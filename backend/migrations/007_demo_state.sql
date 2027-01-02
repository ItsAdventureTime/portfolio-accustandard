-- One row that says when a visitor last changed the sample data. NULL means nothing changed
-- since the last reset. The demo reset uses it and survives a server restart because of it.
CREATE TABLE IF NOT EXISTS public.demo_state (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  changed_at timestamptz
);

INSERT INTO public.demo_state (id) VALUES (true) ON CONFLICT (id) DO NOTHING;
