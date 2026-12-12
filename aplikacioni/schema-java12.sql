-- Ekzekuto pasi të jetë ekzekutuar schema-java11.sql.
ALTER TABLE udhetimet DROP CONSTRAINT IF EXISTS udhetimet_vende_check;
ALTER TABLE udhetimet ADD CONSTRAINT udhetimet_vende_check CHECK (vende >= 0);

CREATE OR REPLACE FUNCTION pergjigju_udhetim_kerkese(
  p_kerkesa_id BIGINT, p_shofer_id TEXT, p_pergjigje TEXT
) RETURNS TEXT LANGUAGE plpgsql AS $$
DECLARE
  v_udhetim_id TEXT;
  v_udhetar_id TEXT;
  v_status TEXT;
  v_vende INTEGER;
  v_pronar TEXT;
BEGIN
  IF p_pergjigje NOT IN ('pranuar', 'refuzuar') THEN RETURN 'pergjigje_e_pavlefshme'; END IF;
  IF NOT EXISTS (
    SELECT 1 FROM profilet WHERE github_id = p_shofer_id AND roli = 'shofer'
  ) THEN RETURN 'ndaluar'; END IF;

  -- Kyç kërkesën dhe udhëtimin së bashku; shkrimet paralele presin dhe rilexojnë vendet.
  SELECT k.udhetim_id, k.udhetar_id, k.status, u.vende, u.shofer_id
    INTO v_udhetim_id, v_udhetar_id, v_status, v_vende, v_pronar
    FROM udhetim_kerkesat k JOIN udhetimet u ON u.id = k.udhetim_id
    WHERE k.id = p_kerkesa_id FOR UPDATE OF k, u;

  IF NOT FOUND THEN RETURN 'nuk_u_gjet'; END IF;
  IF v_pronar IS DISTINCT FROM p_shofer_id THEN RETURN 'ndaluar'; END IF;
  IF v_status <> 'ne_pritje' THEN RETURN 'ishte_' || v_status; END IF;

  IF p_pergjigje = 'pranuar' THEN
    -- Kushti mbron edhe rastin kur dy kërkesa garojnë për vendin e fundit.
    UPDATE udhetimet SET vende = vende - 1 WHERE id = v_udhetim_id AND vende > 0;
    IF NOT FOUND THEN RETURN 'pa_vende'; END IF;
  END IF;

  UPDATE udhetim_kerkesat SET status = p_pergjigje
    WHERE id = p_kerkesa_id AND status = 'ne_pritje';
  IF NOT FOUND THEN RAISE EXCEPTION 'Kërkesa ndryshoi gjatë ruajtjes.'; END IF;

  -- Njoftimi i Javës 11 ruhet në të njëjtin transaksion kur tabela ekziston.
  IF to_regclass('public.njoftimet') IS NOT NULL THEN
    INSERT INTO njoftimet (pranues_id, kerkesa_id, pergjigje)
      VALUES (v_udhetar_id, p_kerkesa_id, p_pergjigje)
      ON CONFLICT (kerkesa_id) DO NOTHING;
  END IF;
  RETURN p_pergjigje;
END;
$$;

-- Mbaj rrugën e pranimit të Javës 10 të pajtueshme.
CREATE OR REPLACE FUNCTION prano_udhetim_kerkese(p_kerkesa_id BIGINT, p_shofer_id TEXT)
RETURNS TEXT LANGUAGE plpgsql AS $$
BEGIN
  RETURN pergjigju_udhetim_kerkese(p_kerkesa_id, p_shofer_id, 'pranuar');
END;
$$;

SELECT id, udhetim_id, udhetar_id, status FROM udhetim_kerkesat ORDER BY id;
SELECT id, vende, shofer_id FROM udhetimet ORDER BY id;
