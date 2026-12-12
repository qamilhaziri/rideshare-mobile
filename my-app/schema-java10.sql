-- Ekzekuto pasi të ekzistojnë `profilet` dhe `udhetimet` (skemat e javëve 4–5).
CREATE TABLE IF NOT EXISTS udhetim_kerkesat (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  udhetim_id TEXT NOT NULL REFERENCES udhetimet(id) ON DELETE CASCADE,
  udhetar_id TEXT NOT NULL REFERENCES profilet(github_id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'ne_pritje' CHECK (status IN ('ne_pritje', 'pranuar')),
  krijuar_me TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (udhetim_id, udhetar_id)
);

-- Bllokon udhëtimin dhe kërkesën së bashku: i njëjti pranim ul vendet maksimumi një herë.
CREATE OR REPLACE FUNCTION prano_udhetim_kerkese(p_kerkesa_id BIGINT, p_shofer_id TEXT)
RETURNS TEXT LANGUAGE plpgsql AS $$
DECLARE
  v_udhetim_id TEXT;
  v_status TEXT;
  v_vende INTEGER;
  v_pronar TEXT;
BEGIN
  SELECT k.udhetim_id, k.status, u.vende, u.shofer_id
    INTO v_udhetim_id, v_status, v_vende, v_pronar
    FROM udhetim_kerkesat k JOIN udhetimet u ON u.id = k.udhetim_id
    WHERE k.id = p_kerkesa_id FOR UPDATE OF k, u;

  IF NOT FOUND THEN RETURN 'nuk_u_gjet'; END IF;
  IF v_pronar IS DISTINCT FROM p_shofer_id THEN RETURN 'ndaluar'; END IF;
  IF v_status = 'pranuar' THEN RETURN 'ishte_pranuar'; END IF;
  IF v_vende < 1 THEN RETURN 'pa_vende'; END IF;

  UPDATE udhetimet SET vende = vende - 1 WHERE id = v_udhetim_id;
  UPDATE udhetim_kerkesat SET status = 'pranuar' WHERE id = p_kerkesa_id;
  RETURN 'pranuar';
END;
$$;

SELECT id, udhetim_id, udhetar_id, status FROM udhetim_kerkesat ORDER BY id;
