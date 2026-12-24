const Parser = require('rss-parser');
const crypto = require('crypto');

const parser = new Parser();

const RSS_FEEDS = [
    {
        name: "BBC Technology",
        url: "https://feeds.bbci.co.uk/news/technology/rss.xml"
    }
];

const fetchNews = async()=>{
       const articles = [];
       for (const feed of RSS_FEEDS){
            const result = await parser.parseURL(feed.url);
            const feedArticles = result.items.map((item) => ({
                id: crypto
                    .createHash("sha256")
                    .update(item.guid || item.link || item.title)
                    .digest("hex"),
                title: item.title || "Untitled",
                description: item.contentSnippet || item.content || "",
                link: item.link || "",
                source: feed.name,
                publishedAt: item.isoDate || item.pubDate || null
            }));

            articles.push(...feedArticles);
       } 
       return articles
}

module.exports = {fetchNews}; // If we have multiple function to export thats why we use curly braces.
// If we are using curly braces here then while importing also we ahve to use curly braces.