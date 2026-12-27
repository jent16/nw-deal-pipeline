-- Safe to run more than once.

CREATE TABLE IF NOT EXISTS agents (
  id   integer PRIMARY KEY,
  name text NOT NULL
);

CREATE TABLE IF NOT EXISTS deals (
  id                  integer PRIMARY KEY,
  agent_id            integer NOT NULL REFERENCES agents(id),
  property_id         text NOT NULL,
  address             text NOT NULL,
  city                text NOT NULL,
  state               text NOT NULL,
  zip                 text NOT NULL,
  property_type       text NOT NULL,
  beds                integer,
  baths               numeric,
  sqft                integer,
  list_price          integer NOT NULL,
  seller_name         text NOT NULL,
  stage               text NOT NULL CHECK (stage IN ('Lead','Evaluating','Offer Made','Negotiating','Under Contract','Closed','Dead')),
  next_step_text      text,
  next_step_date      date,
  expected_close_date date,
  dead_reason         text,
  last_activity_at    timestamptz NOT NULL,
  stage_entered_at    timestamptz NOT NULL,
  created_at          timestamptz NOT NULL,
  CHECK (stage <> 'Dead' OR coalesce(btrim(dead_reason), '') <> '')
);

CREATE TABLE IF NOT EXISTS activity (
  id          serial PRIMARY KEY,
  deal_id     integer NOT NULL REFERENCES deals(id) ON DELETE CASCADE,
  actor_name  text NOT NULL,
  actor_role  text NOT NULL CHECK (actor_role IN ('agent','manager')),
  type        text NOT NULL CHECK (type IN ('created','stage_change','note','next_step')),
  from_stage  text,
  to_stage    text,
  text        text,
  created_at  timestamptz NOT NULL
);

CREATE INDEX IF NOT EXISTS activity_deal_idx ON activity (deal_id, created_at DESC);
CREATE INDEX IF NOT EXISTS deals_agent_idx ON deals (agent_id);
