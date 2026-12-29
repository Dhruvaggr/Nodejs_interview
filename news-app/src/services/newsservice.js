// It will fetch the articles from RSS feeds

// const Parser = require('rss-parser');
// const crypto = require('crypto');

// const parser = new Parser();

// const RSS_FEEDS = [
//     {
//         name: "BBC Technology",
//         url: "https://feeds.bbci.co.uk/news/technology/rss.xml"
//     }
// ];

// const fetchNews = async()=>{
//        const articles = [];
//        for (const feed of RSS_FEEDS){
//             const result = await parser.parseURL(feed.url);
//             const feedArticles = result.items.map((item) => ({
//                 id: crypto
//                     .createHash("sha256")
//                     .update(item.guid || item.link || item.title)
//                     .digest("hex"),
//                 title: item.title || "Untitled",
//                 description: item.contentSnippet || item.content || "",
//                 link: item.link || "",
//                 source: feed.name,
//                 publishedAt: item.isoDate || item.pubDate || null
//             }));

//             articles.push(...feedArticles);
//        } 
//        return articles
// }

// module.exports = {fetchNews}; // If we have multiple function to export thats why we use curly braces.
// // If we are using curly braces here then while importing also we ahve to use curly braces.

const Parser = require("rss-parser");
const crypto = require("crypto");

const parser = new Parser();

const RSS_FEEDS = [
    {
        name: "BBC Technology",
        url: "https://feeds.bbci.co.uk/news/technology/rss.xml"
    },
    {
        name: "BBC World",
        url: "https://feeds.bbci.co.uk/news/world/rss.xml"
    },
    {
        name: "BBC Business",
        url: "https://feeds.bbci.co.uk/news/business/rss.xml"
    },
    {
        name: "BBC Science",
        url: "https://feeds.bbci.co.uk/news/science_and_environment/rss.xml"
    },
    {
        name: "BBC Health",
        url: "https://feeds.bbci.co.uk/news/health/rss.xml"
    }
];

const fetchNews = async () => {
    const articles = [];

    for (const feed of RSS_FEEDS) {
        try {
            console.log(`Fetching feed: ${feed.name}`);

            const result = await parser.parseURL(feed.url);

            const feedArticles = result.items.map((item) => {
                const uniqueValue = item.guid || item.link || item.title;

                return {
                    id: crypto
                        .createHash("sha256")
                        .update(uniqueValue)
                        .digest("hex"),

                    title: item.title || "Untitled",
                    description: item.contentSnippet || item.content || "",
                    link: item.link || "",
                    source: feed.name,
                    publishedAt: item.isoDate || item.pubDate || null
                };
            });

            articles.push(...feedArticles);

            console.log(
                `${feed.name}: ${feedArticles.length} articles fetched`
            );

        } catch (error) {
            console.error(
                `Failed to fetch ${feed.name}:`,
                error.message
            );
        }
    }

    // Remove duplicate articles based on their unique ID
    const uniqueArticles = [
        ...new Map(
            articles.map((article) => [article.id, article])
        ).values()
    ];

    console.log("Total articles fetched:", articles.length);
    console.log("Unique articles after removing duplicates:", uniqueArticles.length);

    return uniqueArticles;
};

module.exports = {fetchNews}; // If we have multiple function to export thats why we use curly braces.
// If we are using curly braces here then while importing also we ahve to use curly braces.
