-- +goose Up
ALTER TABLE overlays
    ADD COLUMN agent_role_override varchar(20) NOT NULL DEFAULT 'auto' CHECK (agent_role_override IN (
        'auto', 'duelist', 'controller', 'initiator', 'sentinel'
    ));
