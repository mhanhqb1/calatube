-- Trigger tự động cập nhật series.total_episodes
CREATE OR REPLACE FUNCTION sync_series_total_episodes()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.series_id IS NOT NULL THEN
      UPDATE series
      SET total_episodes = (
        SELECT COUNT(*) FROM videos
        WHERE series_id = OLD.series_id AND status = 'published'
      )
      WHERE id = OLD.series_id;
    END IF;
  ELSE
    IF NEW.series_id IS NOT NULL THEN
      UPDATE series
      SET total_episodes = (
        SELECT COUNT(*) FROM videos
        WHERE series_id = NEW.series_id AND status = 'published'
      )
      WHERE id = NEW.series_id;
    END IF;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_sync_total_episodes ON videos;
CREATE TRIGGER trg_sync_total_episodes
AFTER INSERT OR UPDATE OR DELETE ON videos
FOR EACH ROW EXECUTE FUNCTION sync_series_total_episodes();
