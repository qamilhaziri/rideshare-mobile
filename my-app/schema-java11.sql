-- Ekzekuto pasi të jetë ekzekutuar schema-java10.sql.
ALTER TABLE udhetim_kerkesat DROP CONSTRAINT IF EXISTS udhetim_kerkesat_status_check;
ALTER TABLE udhetim_kerkesat ADD CONSTRAINT udhetim_kerkesat_status_check
  CHECK (status IN ('ne_pritje', 'pranuar', 'refuzuar'));

CREATE TABLE IF NOT EXISTS njoftimet (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  pranues_id TEXT NOT NULL REFERENCES profilet(github_id) ON DELETE CASCADE,
  kerkesa_id BIGINT NOT NULL UNIQUE REFERENCES udhetim_kerkesat(id) ON DELETE CASCADE,
  pergjigje TEXT NOT NULL CHECK (pergjigje IN ('pranuar', 'refuzuar')),
  krijuar_me TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  lexuar_me TIMESTAMPTZ
);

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
  SELECT k.udhetim_id, k.udhetar_id, k.status, u.vende, u.shofer_id
    INTO v_udhetim_id, v_udhetar_id, v_status, v_vende, v_pronar
    FROM udhetim_kerkesat k JOIN udhetimet u ON u.id = k.udhetim_id
    WHERE k.id = p_kerkesa_id FOR UPDATE OF k, u;

  IF NOT FOUND THEN RETURN 'nuk_u_gjet'; END IF;
  IF v_pronar IS DISTINCT FROM p_shofer_id THEN RETURN 'ndaluar'; END IF;
  IF v_status <> 'ne_pritje' THEN RETURN 'ishte_' || v_status; END IF;
  IF p_pergjigje = 'pranuar' AND v_vende < 1 THEN RETURN 'pa_vende'; END IF;

  IF p_pergjigje = 'pranuar' THEN
    UPDATE udhetimet SET vende = vende - 1 WHERE id = v_udhetim_id;
  END IF;
  UPDATE udhetim_kerkesat SET status = p_pergjigje WHERE id = p_kerkesa_id;
  INSERT INTO njoftimet (pranues_id, kerkesa_id, pergjigje)
    VALUES (v_udhetar_id, p_kerkesa_id, p_pergjigje)
    ON CONFLICT (kerkesa_id) DO NOTHING;
  RETURN p_pergjigje;
END;
$$;

-- Java 10 API-compatibility wrapper; its operation is still idempotent.
CREATE OR REPLACE FUNCTION prano_udhetim_kerkese(p_kerkesa_id BIGINT, p_shofer_id TEXT)
RETURNS TEXT LANGUAGE plpgsql AS $$
BEGIN
  RETURN pergjigju_udhetim_kerkese(p_kerkesa_id, p_shofer_id, 'pranuar');
END;
$$;

SELECT id, pranues_id, kerkesa_id, pergjigje, lexuar_me FROM njoftimet ORDER BY id;
