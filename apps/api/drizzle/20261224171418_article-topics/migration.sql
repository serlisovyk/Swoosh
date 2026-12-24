CREATE TYPE "article_topic" AS ENUM('NEWS', 'ARTICLES', 'TIPS', 'REVIEWS');
ALTER TABLE "articles" ADD COLUMN "topic" "article_topic" DEFAULT 'ARTICLES'::"article_topic" NOT NULL;
CREATE INDEX "articles_topic_index" ON "articles" ("topic");