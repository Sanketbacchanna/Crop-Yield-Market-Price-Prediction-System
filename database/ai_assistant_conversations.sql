CREATE TABLE IF NOT EXISTS ai_assistant_conversations (
    conversation_id CHAR(36) NOT NULL PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(120) NOT NULL DEFAULT 'New conversation',
    language VARCHAR(5) NOT NULL DEFAULT 'en',
    messages JSON NOT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    INDEX ix_ai_assistant_conversations_user_id (user_id),
    CONSTRAINT fk_ai_assistant_conversations_user
        FOREIGN KEY (user_id)
        REFERENCES user_table (user_id)
        ON DELETE CASCADE
);
