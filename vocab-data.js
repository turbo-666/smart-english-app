/**
 * Vocabulary Database with IELTS-level words
 * Organized by CEFR level and topic
 * Used with SRS (Spaced Repetition System) for vocabulary building
 */

const VOCAB_DATA = {
    // CEFR B2-C1 vocabulary for IELTS 5.5-7.0
    b2: [
        { word: "inevitable", pos: "adj", meaning: "certain to happen, unavoidable", example: "It is inevitable that technology will continue to advance.", synonyms: ["unavoidable", "inescapable", "certain"], topic: "general" },
        { word: "comprehensive", pos: "adj", meaning: "complete, including all elements", example: "The report provides a comprehensive analysis of the market.", synonyms: ["complete", "thorough", "all-inclusive"], topic: "academic" },
        { word: "fundamental", pos: "adj", meaning: "forming a necessary base or core", example: "Education is a fundamental right for every child.", synonyms: ["basic", "essential", "core"], topic: "education" },
        { word: "significant", pos: "adj", meaning: "sufficiently great or important to be worthy of attention", example: "There has been a significant improvement in test scores.", synonyms: ["considerable", "substantial", "notable"], topic: "general" },
        { word: "contribute", pos: "v", meaning: "to give something (time, money, etc.) toward a result", example: "Everyone can contribute to environmental protection.", synonyms: ["donate", "provide", "add to"], topic: "environment" },
        { word: "perspective", pos: "n", meaning: "a particular way of viewing something", example: "Traveling gives you a new perspective on life.", synonyms: ["viewpoint", "standpoint", "angle"], topic: "general" },
        { word: "diverse", pos: "adj", meaning: "showing a great deal of variety", example: "The city has a diverse population from many countries.", synonyms: ["varied", "various", "multifaceted"], topic: "society" },
        { word: "enhance", pos: "v", meaning: "to improve the quality or value of something", example: "Reading books can enhance your vocabulary.", synonyms: ["improve", "boost", "strengthen"], topic: "education" },
        { word: "obstacle", pos: "n", meaning: "something that blocks progress", example: "Lack of funding is a major obstacle to the project.", synonyms: ["barrier", "hindrance", "impediment"], topic: "general" },
        { word: "sustainable", pos: "adj", meaning: "able to be maintained at a certain rate or level", example: "We need to find sustainable energy sources.", synonyms: ["renewable", "viable", "lasting"], topic: "environment" },
        { word: "phenomenon", pos: "n", meaning: "a fact or situation that is observed to exist", example: "Climate change is a global phenomenon.", synonyms: ["occurrence", "event", "happening"], topic: "science" },
        { word: "emphasize", pos: "v", meaning: "to give special importance to something", example: "The teacher emphasized the importance of practice.", synonyms: ["highlight", "stress", "underline"], topic: "education" },
        { word: "predominantly", pos: "adv", meaning: "mainly; for the most part", example: "The audience was predominantly students.", synonyms: ["mainly", "mostly", "chiefly"], topic: "general" },
        { word: "deteriorate", pos: "v", meaning: "to become progressively worse", example: "Air quality has deteriorated in recent years.", synonyms: ["worsen", "decline", "degrade"], topic: "environment" },
        { word: "crucial", pos: "adj", meaning: "extremely important or necessary", example: "Sleep is crucial for good health.", synonyms: ["vital", "essential", "critical"], topic: "health" },
        { word: "subsequently", pos: "adv", meaning: "after a particular event or time", example: "The initial results were promising, and subsequently, more funding was allocated.", synonyms: ["afterwards", "later", "then"], topic: "academic" },
        { word: "allocate", pos: "v", meaning: "to distribute or assign resources for a particular purpose", example: "The government allocated additional funds for education.", synonyms: ["distribute", "assign", "earmark"], topic: "general" },
        { word: "implement", pos: "v", meaning: "to put a plan or decision into effect", example: "The company will implement the new policy next month.", synonyms: ["execute", "apply", "carry out"], topic: "business" },
        { word: "predominant", pos: "adj", meaning: "present as the strongest or main element", example: "English is the predominant language of international business.", synonyms: ["dominant", "main", "principal"], topic: "general" },
        { word: "reluctant", pos: "adj", meaning: "unwilling and hesitant", example: "She was reluctant to share her personal information online.", synonyms: ["unwilling", "hesitant", "disinclined"], topic: "general" },
        { word: "demonstrate", pos: "v", meaning: "to show clearly that something is true or exists", example: "The experiment demonstrates the effectiveness of the treatment.", synonyms: ["show", "prove", "illustrate"], topic: "academic" },
        { word: "acknowledge", pos: "v", meaning: "to accept or admit the existence or truth of something", example: "The company acknowledged the mistake and offered compensation.", synonyms: ["admit", "recognize", "concede"], topic: "general" },
        { word: "adequate", pos: "adj", meaning: "satisfactory or acceptable in quality or quantity", example: "The school lacks adequate funding for science equipment.", synonyms: ["sufficient", "enough", "ample"], topic: "education" },
        { word: "fluctuate", pos: "v", meaning: "to rise and fall irregularly", example: "Oil prices fluctuate frequently due to global events.", synonyms: ["vary", "oscillate", "waver"], topic: "business" },
        { word: "consequence", pos: "n", meaning: "a result or effect of an action or condition", example: "Pollution has serious consequences for public health.", synonyms: ["result", "outcome", "repercussion"], topic: "environment" },
        { word: "obligation", pos: "n", meaning: "a duty or commitment to do something", example: "Citizens have an obligation to pay taxes.", synonyms: ["duty", "responsibility", "commitment"], topic: "society" },
        { word: "advocate", pos: "v", meaning: "to publicly recommend or support", example: "Many scientists advocate for stronger environmental regulations.", synonyms: ["support", "endorse", "champion"], topic: "general" },
        { word: "comprise", pos: "v", meaning: "to consist of or be made up of", example: "The committee comprises representatives from five countries.", synonyms: ["consist of", "include", "contain"], topic: "academic" },
        { word: "accessible", pos: "adj", meaning: "able to be reached or easily obtained", example: "The building is accessible to wheelchair users.", synonyms: ["reachable", "available", "obtainable"], topic: "general" }
    ],
    // CEFR C1-C2 vocabulary for IELTS 7.0-8.0+
    c1: [
        { word: "ubiquitous", pos: "adj", meaning: "present, appearing, or found everywhere", example: "Smartphones have become ubiquitous in modern society.", synonyms: ["omnipresent", "pervasive", "universal"], topic: "technology" },
        { word: "exacerbate", pos: "v", meaning: "to make a problem or bad situation worse", example: "Economic sanctions may exacerbate the humanitarian crisis.", synonyms: ["worsen", "aggravate", "intensify"], topic: "society" },
        { word: "pragmatic", pos: "adj", meaning: "dealing with things sensibly and realistically", example: "We need a pragmatic approach to solving this issue.", synonyms: ["practical", "realistic", "sensible"], topic: "general" },
        { word: "discrepancy", pos: "n", meaning: "a lack of compatibility or similarity between facts", example: "There is a discrepancy between the two reports.", synonyms: ["inconsistency", "difference", "disparity"], topic: "academic" },
        { word: "mitigate", pos: "v", meaning: "to make less severe, serious, or painful", example: "Planting trees can help mitigate climate change.", synonyms: ["alleviate", "reduce", "lessen"], topic: "environment" },
        { word: "paradigm", pos: "n", meaning: "a typical example or pattern of something", example: "AI represents a new paradigm in education.", synonyms: ["model", "pattern", "framework"], topic: "technology" },
        { word: "scrutinize", pos: "v", meaning: "to examine or inspect closely and thoroughly", example: "Scientists scrutinize data before publishing results.", synonyms: ["examine", "inspect", "analyze"], topic: "academic" },
        { word: "indispensable", pos: "adj", meaning: "absolutely necessary", example: "Water is indispensable for all forms of life.", synonyms: ["essential", "vital", "crucial"], topic: "general" },
        { word: "ambivalent", pos: "adj", meaning: "having mixed feelings about something", example: "I'm ambivalent about working from home.", synonyms: ["uncertain", "conflicted", "undecided"], topic: "general" },
        { word: "proliferate", pos: "v", meaning: "to increase rapidly in numbers", example: "Online courses have proliferated in recent years.", synonyms: ["multiply", "spread", "expand"], topic: "technology" },
        { word: "conundrum", pos: "n", meaning: "a confusing and difficult problem or question", example: "Balancing economic growth and environmental protection is a conundrum.", synonyms: ["dilemma", "puzzle", "problem"], topic: "society" },
        { word: "vehemently", pos: "adv", meaning: "in a forceful, passionate, or intense manner", example: "She vehemently denied the accusations.", synonyms: ["passionately", "forcefully", "intensely"], topic: "general" },
        { word: "circumscribe", pos: "v", meaning: "to restrict something within limits", example: "Budget constraints circumscribe our research options.", synonyms: ["limit", "restrict", "confine"], topic: "academic" },
        { word: "ostensibly", pos: "adv", meaning: "as appears or is stated to be true, though not necessarily so", example: "He was ostensibly on a business trip, but actually visiting friends.", synonyms: ["apparently", "seemingly", "supposedly"], topic: "general" },
        { word: "juxtapose", pos: "v", meaning: "to place close together for contrasting effect", example: "The artist juxtaposes modern and traditional elements.", synonyms: ["contrast", "compare", "place side by side"], topic: "art" },
        { word: "eradicate", pos: "v", meaning: "to destroy completely; put an end to", example: "The WHO aims to eradicate polio worldwide.", synonyms: ["eliminate", "destroy", "wipe out"], topic: "health" },
        { word: "tenacious", pos: "adj", meaning: "persistent; not easily dispelled or discouraged", example: "Her tenacious effort led to a breakthrough in cancer research.", synonyms: ["persistent", "determined", "resolute"], topic: "general" },
        { word: "ephemeral", pos: "adj", meaning: "lasting for a very short time", example: "Social media trends are often ephemeral.", synonyms: ["fleeting", "transient", "short-lived"], topic: "technology" },
        { word: "corroborate", pos: "v", meaning: "to confirm or support with additional evidence", example: "The witness's testimony corroborated the DNA evidence.", synonyms: ["confirm", "verify", "substantiate"], topic: "academic" },
        { word: "detrimental", pos: "adj", meaning: "tending to cause harm", example: "Excessive screen time can be detrimental to children's development.", synonyms: ["harmful", "damaging", "destructive"], topic: "health" },
        { word: "innate", pos: "adj", meaning: "inborn, natural, existing from birth", example: "Some researchers believe language ability is innate.", synonyms: ["inherent", "inborn", "natural"], topic: "science" },
        { word: "repercussion", pos: "n", meaning: "an unintended consequence of an event or action, typically an unwelcome one", example: "The economic sanctions had severe repercussions on civilians.", synonyms: ["consequence", "aftermath", "effect"], topic: "society" },
        { word: "meticulous", pos: "adj", meaning: "showing great attention to detail; very careful", example: "The scientist kept meticulous records of every experiment.", synonyms: ["thorough", "careful", "precise"], topic: "academic" },
        { word: "profound", pos: "adj", meaning: "very great or intense; very deep", example: "The discovery had a profound impact on the field of medicine.", synonyms: ["deep", "intense", "far-reaching"], topic: "general" }
    ],
    // Phrasal verbs commonly used in IELTS
    phrasal: [
        { word: "bring about", pos: "phr v", meaning: "to cause something to happen", example: "The new policy brought about significant changes.", synonyms: ["cause", "lead to", "result in"], topic: "general" },
        { word: "carry out", pos: "phr v", meaning: "to perform or complete a task", example: "Scientists carried out extensive research on the topic.", synonyms: ["conduct", "perform", "execute"], topic: "academic" },
        { word: "come across", pos: "phr v", meaning: "to find or encounter by chance", example: "I came across an interesting article yesterday.", synonyms: ["encounter", "discover", "stumble upon"], topic: "general" },
        { word: "look into", pos: "phr v", meaning: "to investigate or examine", example: "The committee will look into the matter.", synonyms: ["investigate", "examine", "research"], topic: "academic" },
        { word: "put forward", pos: "phr v", meaning: "to propose or suggest", example: "She put forward a compelling argument.", synonyms: ["propose", "suggest", "present"], topic: "academic" },
        { word: "rule out", pos: "phr v", meaning: "to exclude as a possibility", example: "We cannot rule out the possibility of failure.", synonyms: ["exclude", "eliminate", "dismiss"], topic: "general" },
        { word: "stem from", pos: "phr v", meaning: "to originate from", example: "Many health problems stem from poor diet.", synonyms: ["originate from", "arise from", "derive from"], topic: "health" },
        { word: "account for", pos: "phr v", meaning: "to explain or give a reason for", example: "How do you account for the discrepancy in the data?", synonyms: ["explain", "justify", "clarify"], topic: "academic" },
        { word: "bring up", pos: "phr v", meaning: "to raise a topic or mention something", example: "She brought up an interesting point during the discussion.", synonyms: ["raise", "mention", "introduce"], topic: "general" },
        { word: "figure out", pos: "phr v", meaning: "to solve or understand something", example: "We need to figure out the root cause of the problem.", synonyms: ["solve", "understand", "work out"], topic: "general" },
        { word: "point out", pos: "phr v", meaning: "to draw attention to a fact", example: "The researcher pointed out a flaw in the previous study.", synonyms: ["highlight", "indicate", "draw attention to"], topic: "academic" },
        { word: "set up", pos: "phr v", meaning: "to establish or arrange something", example: "The government set up a committee to investigate the issue.", synonyms: ["establish", "create", "arrange"], topic: "general" },
        { word: "take on", pos: "phr v", meaning: "to accept a challenge or responsibility", example: "She took on the role of team leader despite the challenges.", synonyms: ["accept", "undertake", "assume"], topic: "work" },
        { word: "bring about", pos: "phr v", meaning: "to cause to happen", example: "The revolution brought about sweeping social changes.", synonyms: ["cause", "create", "produce"], topic: "society" }
    ],

    // Idioms commonly used in IELTS speaking
    idioms: [
        { word: "a double-edged sword", pos: "idiom", meaning: "something that has both favorable and unfavorable consequences", example: "Social media is a double-edged sword — it connects people but can also cause anxiety.", synonyms: ["mixed blessing", "two-edged weapon"], topic: "technology" },
        { word: "the tip of the iceberg", pos: "idiom", meaning: "the small visible part of a much larger problem", example: "These pollution statistics are just the tip of the iceberg.", synonyms: ["surface", "beginning", "small part"], topic: "environment" },
        { word: "cost an arm and a leg", pos: "idiom", meaning: "to be extremely expensive", example: "University tuition in some countries costs an arm and a leg.", synonyms: ["very expensive", "pricey", "costly"], topic: "education" },
        { word: "hit the nail on the head", pos: "idiom", meaning: "to describe exactly what is causing a situation or problem", example: "You hit the nail on the head when you said the issue is lack of funding.", synonyms: ["be exactly right", "be spot on"], topic: "general" },
        { word: "a blessing in disguise", pos: "idiom", meaning: "something that seems bad but turns out to be good", example: "Losing my job was a blessing in disguise — it led me to a better career.", synonyms: ["hidden benefit", "unexpected good"], topic: "general" },
        { word: "in a nutshell", pos: "idiom", meaning: "in summary; briefly", example: "In a nutshell, the report recommends investing in renewable energy.", synonyms: ["briefly", "in short", "to sum up"], topic: "academic" },
        { word: "on the same page", pos: "idiom", meaning: "having a shared understanding of a situation", example: "Let's make sure everyone is on the same page before we proceed.", synonyms: ["in agreement", "aligned"], topic: "work" },
        { word: "a hot potato", pos: "idiom", meaning: "a controversial issue that people avoid discussing", example: "Immigration has become a political hot potato in many countries.", synonyms: ["controversial issue", "sensitive topic"], topic: "society" }
    ],

    // Collocations frequently tested in IELTS
    collocations: [
        { word: "heavily reliant", pos: "collocation", meaning: "very dependent on something", example: "Modern society is heavily reliant on technology.", synonyms: ["strongly dependent", "deeply dependent"], topic: "technology" },
        { word: "deeply rooted", pos: "collocation", meaning: "firmly established", example: "Cultural traditions are deeply rooted in society.", synonyms: ["firmly established", "ingrained"], topic: "society" },
        { word: "sharply divided", pos: "collocation", meaning: "strongly split in opinion", example: "Public opinion is sharply divided on this issue.", synonyms: ["strongly split", "deeply split"], topic: "society" },
        { word: "widely regarded", pos: "collocation", meaning: "generally considered by many", example: "She is widely regarded as the best candidate.", synonyms: ["generally considered", "broadly seen"], topic: "general" },
        { word: "strongly influenced", pos: "collocation", meaning: "deeply affected by", example: "Young people are strongly influenced by social media.", synonyms: ["deeply affected", "heavily impacted"], topic: "technology" }
    ],

    // Listening practice materials
    listening: [
        {
            id: "lp1",
            title: "Campus Conversation",
            level: "B2",
            topic: "education",
            text: "Professor: Good morning, Sarah. I wanted to discuss your research proposal. I found it quite comprehensive, but there are a few areas that need refinement. Sarah: Thank you, Professor. I appreciate your feedback. Which sections did you think needed work? Professor: Primarily the methodology. You've outlined your approach, but I think you need to be more specific about your data collection methods. Also, your literature review could benefit from including more recent studies. Sarah: I see. I was planning to add some sources from this year's journals. Would you recommend any particular researchers I should look into? Professor: Definitely look at Dr. Chen's work on cognitive development. Her recent publications are quite groundbreaking. Also, I'd suggest narrowing your research question. It's currently a bit too broad for a master's thesis.",
            questions: [
                { q: "What does the professor think about Sarah's proposal?", options: ["It's completely inadequate", "It's comprehensive but needs refinement", "It's perfect as is", "It's too short"], answer: 1 },
                { q: "Which section needs the most work?", options: ["The introduction", "The conclusion", "The methodology", "The references"], answer: 2 },
                { q: "What does the professor recommend about the research question?", options: ["Make it broader", "Narrow it down", "Remove it entirely", "Keep it the same"], answer: 1 },
                { q: "Whose work does the professor specifically recommend?", options: ["Dr. Smith", "Dr. Chen", "Dr. Brown", "Dr. Lee"], answer: 1 }
            ]
        },
        {
            id: "lp2",
            title: "Environmental Lecture",
            level: "C1",
            topic: "environment",
            text: "Today I want to discuss the phenomenon of ocean acidification, which is often referred to as climate change's equally evil twin. When we talk about carbon dioxide emissions, we usually focus on the greenhouse effect and global warming. However, the oceans absorb approximately twenty-five percent of all CO2 emissions from the atmosphere. This absorption triggers a chemical reaction that lowers the pH of seawater, making it more acidic. This acidification has devastating consequences for marine ecosystems, particularly for organisms that build calcium carbonate shells, such as corals, mollusks, and some plankton species. The current rate of acidification is unprecedented in at least three hundred million years. If we continue on our current trajectory, by the end of this century, ocean pH could drop by another 0.3 to 0.4 units, which would be catastrophic for marine biodiversity.",
            questions: [
                { q: "What percentage of CO2 emissions do oceans absorb?", options: ["10%", "15%", "25%", "50%"], answer: 2 },
                { q: "Which organisms are most affected by acidification?", options: ["Fish", "Whales", "Shell-building organisms", "Seaweed"], answer: 2 },
                { q: "How unprecedented is the current acidification rate?", options: ["In 100 million years", "In 300 million years", "In 500 million years", "In 1 billion years"], answer: 1 },
                { q: "What could happen by the end of the century?", options: ["pH could drop 0.3-0.4 units", "pH could rise 0.3-0.4 units", "No change in pH", "Oceans could become alkaline"], answer: 0 }
            ]
        },
        {
            id: "lp3",
            title: "Job Interview",
            level: "B2",
            topic: "work",
            text: "Interviewer: So, Michael, tell me about your experience in project management. Michael: I've been working in project management for about six years now. In my current role, I oversee a team of twelve people, coordinating product development from conception to launch. I'm particularly proud of a project I led last year where we delivered a new software platform two weeks ahead of schedule and fifteen percent under budget. Interviewer: That's impressive. How did you manage to come in under budget? Michael: The key was early planning and risk assessment. I identified potential bottlenecks in the development cycle and allocated resources more efficiently. We also adopted an agile methodology, which allowed us to pivot quickly when we encountered unexpected challenges. Interviewer: And how do you handle conflict within your team? Michael: I believe in addressing conflicts proactively. I schedule one-on-one meetings with team members to understand their perspectives and find mutually beneficial solutions. I've found that most conflicts stem from miscommunication rather than genuine disagreements.",
            questions: [
                { q: "How long has Michael worked in project management?", options: ["3 years", "4 years", "6 years", "10 years"], answer: 2 },
                { q: "How large is Michael's current team?", options: ["5 people", "8 people", "12 people", "20 people"], answer: 2 },
                { q: "How much under budget was the project?", options: ["5%", "10%", "15%", "20%"], answer: 2 },
                { q: "What does Michael think most conflicts stem from?", options: ["Personality clashes", "Miscommunication", "Resource allocation", "Scheduling issues"], answer: 1 }
            ]
        },
        {
            id: "lp4",
            title: "Technology and Society",
            level: "C1",
            topic: "technology",
            text: "Welcome to today's lecture on the societal impact of artificial intelligence. AI is no longer a futuristic concept — it's deeply embedded in our daily lives, from the algorithms that curate our social media feeds to the navigation systems that guide our commutes. However, this rapid integration raises important ethical questions. Consider the issue of algorithmic bias. When AI systems are trained on historical data, they can inherit and amplify existing societal prejudices. For example, a hiring algorithm trained on data from a predominantly male industry might inadvertently discriminate against female candidates. This isn't because the algorithm is malicious, but because it's learning from biased historical patterns. Another critical concern is privacy. AI systems require vast amounts of data to function effectively, and this data often includes personal information. The question we must ask is: who owns this data, and who has the right to use it? Furthermore, as AI becomes more sophisticated, we face the challenge of transparency. Deep learning models, in particular, operate as black boxes — even their creators cannot always explain why they make specific decisions. This lack of transparency is particularly problematic in high-stakes domains like healthcare and criminal justice.",
            questions: [
                { q: "What is the main concern about algorithmic bias?", options: ["AI systems are intentionally malicious", "AI inherits and amplifies societal prejudices from training data", "AI systems cannot process historical data", "AI systems are too slow"], answer: 1 },
                { q: "What example of algorithmic bias is given?", options: ["A navigation system giving wrong directions", "A hiring algorithm discriminating against female candidates", "A social media feed showing too many ads", "A healthcare AI misdiagnosing patients"], answer: 1 },
                { q: "What privacy concern is raised?", options: ["AI systems are too expensive", "AI systems require vast amounts of personal data", "AI systems are difficult to build", "AI systems are too slow"], answer: 1 },
                { q: "What does 'black box' mean in the context of deep learning?", options: ["The AI is physically stored in a black box", "The AI operates secretly without anyone understanding its decisions", "The AI uses dark mode interfaces", "The AI is encrypted for security"], answer: 1 },
                { q: "Which domains are mentioned as particularly problematic for lack of transparency?", options: ["Entertainment and gaming", "Healthcare and criminal justice", "Education and sports", "Retail and advertising"], answer: 1 }
            ]
        },
        {
            id: "lp5",
            title: "Health and Nutrition",
            level: "B2",
            topic: "health",
            text: "Dr. Martinez: Today we're discussing the gut microbiome with Dr. James Lee, a leading researcher in this field. Dr. Lee, can you explain what the gut microbiome is? Dr. Lee: Certainly. The gut microbiome refers to the trillions of microorganisms that live in our digestive tract. These bacteria, viruses, and fungi play a crucial role in our overall health — they help digest food, produce vitamins, and even influence our immune system. Dr. Martinez: That's fascinating. How does our diet affect the microbiome? Dr. Lee: Diet is perhaps the single most important factor. A diverse diet rich in fiber — fruits, vegetables, whole grains — promotes a diverse and healthy microbiome. On the other hand, a diet high in processed foods and sugar can reduce microbial diversity, which has been linked to various health issues including obesity, diabetes, and even depression. Dr. Martinez: Are you saying that gut bacteria can affect mental health? Dr. Lee: Exactly. The gut-brain axis is a rapidly growing area of research. Studies have shown that certain gut bacteria produce neurotransmitters like serotonin and dopamine. In fact, about ninety percent of the body's serotonin is produced in the gut. Dr. Martinez: That's remarkable. What practical advice would you give our listeners? Dr. Lee: Eat a wide variety of plant-based foods, limit processed foods, and consider fermented foods like yogurt, kimchi, and sauerkraut, which contain beneficial probiotic bacteria.",
            questions: [
                { q: "What is the gut microbiome?", options: ["A type of diet", "Microorganisms in the digestive tract", "A medical procedure", "A vitamin supplement"], answer: 1 },
                { q: "What type of diet promotes a healthy microbiome?", options: ["High in processed foods", "Rich in fiber and diverse", "High in sugar", "Meat-only diet"], answer: 1 },
                { q: "What percentage of serotonin is produced in the gut?", options: ["50%", "70%", "90%", "100%"], answer: 2 },
                { q: "What foods does Dr. Lee recommend?", options: ["Fast food and soda", "Fermented foods like yogurt and kimchi", "Only meat products", "Processed snacks"], answer: 1 },
                { q: "What health issues are linked to reduced microbial diversity?", options: ["Only digestive problems", "Obesity, diabetes, and depression", "Only skin conditions", "Only allergies"], answer: 1 }
            ]
        },
        {
            id: "lp6",
            title: "Travel and Tourism Discussion",
            level: "B2",
            topic: "travel",
            text: "Guide: Good morning everyone, and welcome to our discussion on sustainable tourism. I'm Sarah, your guide for today's workshop. Let me start by asking — how many of you have visited a tourist destination that felt overcrowded? Nearly everyone, I see. That's what we call overtourism, and it's one of the biggest challenges facing the travel industry today. Popular destinations like Venice, Barcelona, and Machu Picchu have struggled with the environmental and social impacts of too many visitors. The good news is that sustainable tourism offers a solution. This approach focuses on three pillars: environmental conservation, economic benefit for local communities, and cultural preservation. For travelers, this means choosing eco-friendly accommodations, respecting local customs, and visiting during off-peak seasons. It also means being mindful of your carbon footprint — taking trains instead of short flights when possible, and supporting local businesses rather than international chains. Remember, the goal isn't to stop traveling — it's to travel in a way that preserves destinations for future generations.",
            questions: [
                { q: "What is overtourism?", options: ["A type of transportation", "When too many visitors overwhelm a destination", "A travel booking system", "A type of hotel"], answer: 1 },
                { q: "Which destinations are mentioned as struggling with overtourism?", options: ["Paris, London, and Rome", "Venice, Barcelona, and Machu Picchu", "Tokyo, Seoul, and Bangkok", "New York, LA, and Chicago"], answer: 1 },
                { q: "What are the three pillars of sustainable tourism?", options: ["Speed, comfort, and price", "Environmental, economic, and cultural", "Food, lodging, and transport", "Adventure, relaxation, and shopping"], answer: 1 },
                { q: "What does the guide recommend for reducing carbon footprint?", options: ["Flying more often", "Taking trains instead of short flights", "Driving alone", "Taking cruises"], answer: 1 },
                { q: "What is the goal of sustainable tourism?", options: ["To stop people from traveling", "To preserve destinations for future generations", "To make travel cheaper", "To increase tourism revenue"], answer: 1 }
            ]
        },
        {
            id: "lp7",
            title: "Science Podcast: Space Exploration",
            level: "C1",
            topic: "science",
            text: "Host: Welcome back to Science Horizons. Today we have Dr. Elena Vasquez, an astrophysicist at MIT, discussing the future of space exploration. Dr. Vasquez, there's been a lot of buzz about returning to the Moon. What's driving this renewed interest? Dr. Vasquez: It's a combination of factors. Firstly, advances in rocket technology, particularly reusable launch vehicles pioneered by private companies, have dramatically reduced the cost of reaching orbit. What once cost billions can now be achieved for hundreds of millions — still significant, but far more accessible. Secondly, we've confirmed the presence of water ice near the lunar poles, which is extraordinarily valuable — it can be used for drinking water, oxygen production, and even as rocket propellant if broken down into hydrogen and oxygen. Host: So the Moon could serve as a refueling station? Dr. Vasquez: Precisely. It could be a stepping stone to Mars and beyond. The Moon's lower gravity makes it far cheaper to launch from than Earth. But beyond logistics, there are scientific motivations. The far side of the Moon is completely shielded from Earth's radio interference, making it ideal for radio telescopes. And studying lunar geology can give us insights into the early solar system that simply don't survive on Earth due to our active geology and atmosphere. Host: Are there concerns about the commercialization of space? Dr. Vasquez: Absolutely. Questions about who owns resources extracted from the Moon or asteroids remain legally unresolved. The 1967 Outer Space Treaty prohibits national appropriation, but it's ambiguous about private entities. This is going to be one of the defining legal challenges of our era.",
            questions: [
                { q: "What has primarily reduced the cost of reaching orbit?", options: ["Government funding increases", "Reusable launch vehicles from private companies", "New fuel types", "International cooperation"], answer: 1 },
                { q: "Why is water ice on the Moon particularly valuable?", options: ["For farming only", "For drinking, oxygen production, and rocket propellant", "Only for scientific research", "For cooling equipment"], answer: 1 },
                { q: "What makes the Moon's far side ideal for radio telescopes?", options: ["It is closer to stars", "It is shielded from Earth's radio interference", "It has no atmosphere", "It has a stable temperature"], answer: 1 },
                { q: "What legal issue does Dr. Vasquez raise about space commercialization?", options: ["Who can send astronauts", "Who owns resources extracted from celestial bodies", "How to regulate space tourism", "How to manage space debris"], answer: 1 },
                { q: "What does the 1967 Outer Space Treaty prohibit?", options: ["Commercial rocket launches", "National appropriation of space resources", "Sending animals to space", "Military operations in space"], answer: 1 }
            ]
        },
        {
            id: "lp8",
            title: "City Planning Lecture",
            level: "C1",
            topic: "society",
            text: "Today's lecture focuses on the concept of the fifteen-minute city — an urban planning philosophy that has gained considerable traction in recent years, particularly following its high-profile implementation in Paris. The core idea, championed by French-Colombian urbanist Carlos Moreno, is that all essential services and activities — work, shopping, education, healthcare, and leisure — should be accessible within a fifteen-minute walk or bicycle ride from any resident's home. This stands in stark contrast to the twentieth-century model of zoning, which separated residential, commercial, and industrial areas, necessitating car travel for virtually every activity. The environmental benefits of the fifteen-minute city are substantial: reduced car dependency directly translates to lower carbon emissions and improved air quality. But the social benefits may be equally significant. When people can accomplish daily tasks on foot or by bicycle, they tend to have more spontaneous interactions with neighbors, fostering a stronger sense of community. Children gain independence as they can safely navigate their neighborhoods alone. Economically, local businesses benefit from consistent foot traffic rather than competing with large out-of-town retail complexes. However, critics raise valid concerns. Property prices in walkable neighborhoods tend to be higher, potentially displacing lower-income residents — a phenomenon known as green gentrification. There is also the challenge of retrofitting existing car-centric suburbs, which would require substantial infrastructure investment. Furthermore, the model works best in dense urban environments and may be less applicable to sprawling cities or rural areas.",
            questions: [
                { q: "What is the core principle of the fifteen-minute city?", options: ["All residents must live within 15 minutes of the city center", "All essential services should be within 15 minutes by foot or bike", "Cities should only take 15 minutes to cross", "Public transport should run every 15 minutes"], answer: 1 },
                { q: "Who championed this urban planning philosophy?", options: ["A French architect", "Carlos Moreno, a French-Colombian urbanist", "The Paris city government", "The European Union"], answer: 1 },
                { q: "What was the twentieth-century urban planning approach that this concept challenges?", options: ["Mixed-use development", "Zoning that separated residential and commercial areas", "High-density construction", "Green belt policies"], answer: 1 },
                { q: "What is 'green gentrification'?", options: ["Making neighborhoods greener through tree planting", "Higher property prices in walkable areas displacing lower-income residents", "Green energy use in buildings", "Environmental regulations on development"], answer: 1 },
                { q: "What limitation of the fifteen-minute city model does the speaker acknowledge?", options: ["It is too expensive to implement anywhere", "It works best in dense areas and less well in suburbs or rural zones", "No one has actually tried it yet", "It requires eliminating all cars"], answer: 1 }
            ]
        }
    ],

    // Reading comprehension passages
    reading: [
        {
            id: "rp1",
            title: "The Psychology of Habit Formation",
            level: "B2",
            topic: "psychology",
            text: "Habits are the invisible architecture of daily life. Research suggests that approximately forty percent of our daily actions are not conscious decisions but habits — behaviors that have become automatic through repetition. The neuroscience behind habit formation reveals a three-step loop: cue, routine, and reward. The cue is the trigger that initiates the behavior, the routine is the behavior itself, and the reward is the positive outcome that reinforces the habit.\n\nUnderstanding this loop is crucial for anyone seeking to change their behavior. The key insight is that you cannot truly eliminate a bad habit; you can only replace it. The cue and reward remain the same, but the routine in between changes. For example, if stress (cue) triggers snacking (routine) which provides temporary relief (reward), one might replace the snacking with a short walk.\n\nStudies by Phillippa Lally at University College London found that it takes an average of sixty-six days to form a new habit, though this varies significantly depending on the complexity of the behavior and individual differences. Simple habits, like drinking a glass of water after breakfast, might take as few as eighteen days, while more complex routines could require over eight months.\n\nThe most effective approach to habit formation involves starting small. Rather than attempting to overhaul your entire lifestyle overnight, successful habit changers focus on one specific behavior at a time. They also benefit from implementation intentions — specific plans that define when and where the new behavior will occur. For instance, 'I will meditate for five minutes at 7 AM in my bedroom' is far more effective than a vague goal like 'I want to meditate more.'",
            questions: [
                { q: "What percentage of daily actions are habits rather than conscious decisions?", options: ["20%", "30%", "40%", "50%"], answer: 2 },
                { q: "What are the three steps of the habit loop?", options: ["Trigger, action, result", "Cue, routine, reward", "Start, middle, end", "Desire, behavior, satisfaction"], answer: 1 },
                { q: "According to Lally's research, what is the average time to form a new habit?", options: ["21 days", "30 days", "66 days", "100 days"], answer: 2 },
                { q: "What does the author recommend as the best approach to habit formation?", options: ["Change everything at once", "Start small with one behavior", "Use willpower alone", "Follow a strict schedule"], answer: 1 },
                { q: "What are 'implementation intentions'?", options: ["Goals you intend to achieve", "Specific plans defining when and where", "Intentions to implement technology", "Plans for implementing changes at work"], answer: 1 }
            ]
        },
        {
            id: "rp2",
            title: "Urban Green Spaces and Public Health",
            level: "C1",
            topic: "environment",
            text: "The relationship between urban green spaces and public health has garnered increasing attention from researchers and policymakers alike. A seminal study published in Scientific Reports in 2019 analyzed the health records of over twenty thousand participants and found that individuals who spent at least two hours per week in nature reported significantly better health and well-being than those who did not.\n\nThe mechanisms through which green spaces confer health benefits are multifaceted. Trees and vegetation improve air quality by filtering particulate matter and absorbing pollutants such as nitrogen dioxide and ozone. This is particularly significant in urban areas, where air pollution contributes to respiratory diseases, cardiovascular problems, and premature mortality. Moreover, green spaces mitigate the urban heat island effect, where cities experience significantly higher temperatures than surrounding rural areas due to heat-absorbing surfaces like concrete and asphalt.\n\nBeyond the physiological benefits, exposure to nature has profound effects on mental health. Researchers at Stanford University found that walking in a green environment, as opposed to a busy urban setting, reduced activity in the subgenual prefrontal cortex — a brain region associated with rumination, a repetitive thought pattern linked to depression. Furthermore, green spaces encourage physical activity, facilitate social interaction, and provide a sense of connection to the natural world, all of which contribute to psychological well-being.\n\nDespite these compelling benefits, access to green spaces remains profoundly unequal. Low-income neighborhoods and marginalized communities often have disproportionately limited access to parks and natural areas — a phenomenon some researchers term 'green space deprivation.' Addressing this inequity requires deliberate urban planning and policy interventions that prioritize green infrastructure in underserved areas, rather than treating it as a luxury reserved for affluent communities.",
            questions: [
                { q: "How much time in nature per week is associated with better health?", options: ["At least 30 minutes", "At least 1 hour", "At least 2 hours", "At least 5 hours"], answer: 2 },
                { q: "Which pollutants do trees help filter?", options: ["Only CO2", "Nitrogen dioxide and ozone", "Only particulate matter", "All chemicals"], answer: 1 },
                { q: "What brain region is associated with rumination?", options: ["Hippocampus", "Amygdala", "Subgenual prefrontal cortex", "Cerebellum"], answer: 2 },
                { q: "What is 'green space deprivation'?", options: ["Lack of plants in homes", "Unequal access to green spaces in low-income areas", "Destruction of parks", "Overcrowding in parks"], answer: 1 },
                { q: "What does the author suggest as a solution to green space inequality?", options: ["Build more private gardens", "Prioritize green infrastructure in underserved areas", "Move people to rural areas", "Reduce urban population"], answer: 1 }
            ]
        },
        {
            id: "rp3",
            title: "The Rise of Remote Work",
            level: "B2",
            topic: "work",
            text: "The COVID-19 pandemic accelerated a shift that was already underway: the transition from traditional office-based work to remote work. What began as a temporary measure has, for many organizations, become a permanent fixture. This transformation has profound implications for employees, employers, and society at large.\n\nFor employees, remote work offers undeniable benefits. The elimination of daily commutes saves time and reduces stress, while the flexibility to design one's own work environment can boost productivity. Parents, in particular, have welcomed the ability to balance professional responsibilities with childcare. However, remote work is not without its challenges. Many workers report feeling isolated and struggle to maintain boundaries between work and personal life. The lack of informal social interactions — the so-called water cooler conversations — can also hinder collaboration and creativity.\n\nEmployers, too, face a complex calculus. On one hand, remote work can reduce overhead costs associated with office space and broaden the talent pool by removing geographic constraints. On the other hand, managing remote teams requires new skills and technologies, and some companies worry about a decline in innovation and company culture.\n\nThe societal implications are perhaps the most far-reaching. As knowledge workers disperse from urban centers, local economies in smaller cities and rural areas may benefit. Conversely, businesses that depend on office workers — restaurants, cafes, transit systems — in major cities face significant challenges. The housing market, too, is being reshaped as demand shifts from city-center apartments to larger homes with dedicated office spaces.\n\nUltimately, the future of work is likely to be hybrid, combining the best elements of both remote and in-person collaboration. Organizations that successfully navigate this transition will be those that prioritize flexibility, invest in digital infrastructure, and reimagine management practices for a distributed workforce.",
            questions: [
                { q: "What accelerated the shift to remote work?", options: ["Economic recession", "The COVID-19 pandemic", "Technological advancement alone", "Government regulations"], answer: 1 },
                { q: "What is a benefit of remote work for employees?", options: ["Higher salaries", "Elimination of commutes and more flexibility", "More meetings", "Larger offices"], answer: 1 },
                { q: "What challenge do remote workers report?", options: ["Too much travel", "Feeling isolated and struggling with work-life boundaries", "Excessive pay", "Too many promotions"], answer: 1 },
                { q: "What are 'water cooler conversations' associated with?", options: ["Formal meetings", "Informal social interactions that aid collaboration", "Drinking water regulations", "Office maintenance"], answer: 1 },
                { q: "What is the likely future of work according to the passage?", options: ["Fully remote", "Fully office-based", "Hybrid combining remote and in-person", "No work at all"], answer: 2 }
            ]
        },
        {
            id: "rp4",
            title: "Artificial Intelligence in Education",
            level: "C1",
            topic: "technology",
            text: "The integration of artificial intelligence into educational systems represents one of the most significant pedagogical shifts in centuries. From adaptive learning platforms that adjust to individual student needs to AI-powered writing assistants that provide real-time feedback, the potential applications are vast and transformative. However, this technological revolution also raises critical questions about equity, pedagogy, and the very purpose of education.\n\nProponents of AI in education argue that it can democratize access to personalized learning. In a traditional classroom, a single teacher must cater to dozens of students simultaneously, inevitably leaving some behind while others are insufficiently challenged. AI-driven adaptive systems, by contrast, can identify each student's strengths and weaknesses in real time, adjusting the difficulty and pace of instruction accordingly. This capability is particularly valuable in subjects like mathematics and language learning, where concepts build upon one another sequentially.\n\nMoreover, AI can serve as a tireless tutor, available twenty-four hours a day. Students in remote areas or those who cannot afford private tutoring can benefit from AI-powered learning tools that provide instant feedback and explanations. This has the potential to narrow the educational achievement gap between privileged and disadvantaged students.\n\nCritics, however, raise legitimate concerns. There is the risk of over-reliance on technology, where students become dependent on AI assistance and fail to develop critical thinking and problem-solving skills independently. Furthermore, AI systems are only as good as the data they are trained on, and biased training data could perpetuate existing educational inequities rather than ameliorate them. Privacy is another significant concern, as educational AI systems collect vast amounts of data about students' learning patterns, behaviors, and even emotional states.\n\nPerhaps the most fundamental question is philosophical: What is the purpose of education? If it is merely the transmission of knowledge and the development of skills, then AI can undoubtedly play a central role. But if education is also about developing character, fostering social skills, and cultivating wisdom — goals that require human relationships and mentorship — then AI must remain a tool in service of human educators, not a replacement for them.",
            questions: [
                { q: "What is the main argument of AI proponents in education?", options: ["AI should replace teachers entirely", "AI can provide personalized learning at scale", "AI makes schools unnecessary", "AI is only useful for grading"], answer: 1 },
                { q: "How do AI-driven adaptive systems work?", options: ["They teach all students the same way", "They adjust difficulty and pace based on individual student needs", "They only work with gifted students", "They replace textbooks with videos"], answer: 1 },
                { q: "What is a concern about over-reliance on AI?", options: ["Students might become too intelligent", "Students may fail to develop independent critical thinking skills", "AI systems are too expensive", "AI systems require too much electricity"], answer: 1 },
                { q: "What privacy concern is raised?", options: ["AI systems share data with competitors", "AI systems collect vast amounts of data about students", "AI systems are vulnerable to hacking", "AI systems record without permission"], answer: 1 },
                { q: "What philosophical question does the author pose?", options: ["Whether AI is intelligent", "What the purpose of education is", "Whether AI will replace humans", "Whether technology is good or bad"], answer: 1 }
            ]
        }
    ],

    // Writing task prompts with model answers
    writing: [
        {
            id: "wt1",
            type: "Task 2",
            level: "B2",
            prompt: "Some people believe that university education should be free for everyone. To what extent do you agree or disagree?",
            modelAnswer: "The question of whether university education should be free for all is a topic of considerable debate. While I acknowledge the financial barriers that many students face, I believe that completely free higher education may not be the most sustainable solution.\n\nOn one hand, making university education free would undoubtedly increase accessibility. Many talented individuals from disadvantaged backgrounds are currently deterred from pursuing higher education due to prohibitive costs. By eliminating tuition fees, society could tap into a broader talent pool, ultimately benefiting economic growth and social mobility. Furthermore, countries like Germany and Scandinavian nations have demonstrated that free education is practically feasible.\n\nOn the other hand, the financial burden of providing free education to all is substantial. Universities require significant funding for facilities, research, and faculty salaries. If the government bears the entire cost, it may lead to increased taxation or reduced quality of education due to budget constraints. Additionally, when education is free, some students may lack motivation, as they have no personal financial investment in their studies.\n\nIn my view, a balanced approach would be more effective. Rather than making education entirely free, governments could implement a sliding scale fee system based on family income, ensuring that those who can afford to pay do so, while those who cannot receive full or partial support. This approach maintains the quality of education while addressing equity concerns.\n\nIn conclusion, while the ideal of free education is appealing, a nuanced approach that balances accessibility with sustainability is more pragmatic and likely to produce better outcomes for both individuals and society.",
            keyPoints: ["Clear thesis statement", "Balanced argument with concessions", "Specific examples (Germany, Scandinavia)", "Practical alternative solution proposed", "Cohesive linking words used effectively", "250+ words"]
        },
        {
            id: "wt2",
            type: "Task 2",
            level: "C1",
            prompt: "In many countries, the amount of crime is increasing. What do you think are the main causes of crime? How can we deal with those causes?",
            modelAnswer: "The rising tide of criminal activity in numerous nations is a matter of pressing concern. This essay will examine the principal factors driving this trend and propose multifaceted strategies to address them.\n\nThe root causes of escalating crime rates are complex and interrelated. Foremost among them is socioeconomic inequality. When segments of society are denied access to quality education, stable employment, and adequate housing, some individuals inevitably turn to crime as a means of survival or as an expression of frustration. Additionally, the proliferation of substance abuse plays a significant role; drug addiction not only drives drug-related offenses but also fuels theft and violent crime as addicts seek to finance their habits. Furthermore, the breakdown of traditional family structures and community support networks has left many young people without positive role models or guidance, making them more susceptible to criminal influences.\n\nAddressing these underlying causes requires a comprehensive, multi-pronged approach. Firstly, governments must invest heavily in education and job training programs, particularly in disadvantaged areas. By equipping individuals with marketable skills and qualifications, we can reduce the economic desperation that often precipitates criminal behavior. Secondly, rather than treating drug addiction solely as a criminal justice issue, a public health approach emphasizing rehabilitation and harm reduction would be more effective. Countries like Portugal, which decriminalized drug use and invested in treatment programs, have seen significant reductions in drug-related crime. Finally, community-based intervention programs that provide mentorship and after-school activities for at-risk youth can help fill the void left by fragmented family structures.\n\nIn conclusion, while the causes of crime are deeply entrenched in social and economic structures, they are not insurmountable. By addressing inequality, treating addiction as a health issue, and strengthening community support systems, societies can make meaningful progress in reducing crime rates.",
            keyPoints: ["Strong topic introduction", "Two clear cause paragraphs with specific factors", "Three detailed solution paragraphs", "Real-world example (Portugal)", "Advanced vocabulary and complex sentences", "Clear paragraph structure"]
        },
        {
            id: "wt3",
            type: "Task 2",
            level: "B2",
            prompt: "Some people think that social media has a negative impact on relationships. To what extent do you agree or disagree?",
            modelAnswer: "The pervasive influence of social media on interpersonal relationships has become a subject of intense debate. While some argue that platforms like Facebook and Instagram erode genuine human connections, I believe that social media's impact is more nuanced, offering both benefits and drawbacks.\n\nOn the negative side, social media can indeed diminish the quality of face-to-face interactions. Many people find themselves absorbed in their phones during social gatherings, a phenomenon so common that it has earned the term 'phubbing' — phone snubbing. This behavior can make companions feel ignored and undervalued. Additionally, the curated nature of social media posts can create unrealistic expectations, as people compare their own relationships to the idealized versions portrayed online, leading to dissatisfaction and insecurity.\n\nHowever, social media also facilitates connections that would otherwise be impossible. For families and friends separated by geography, video calls and messaging apps provide a lifeline, allowing them to maintain meaningful relationships across vast distances. Furthermore, social media platforms enable people to find communities based on shared interests and experiences, from support groups for rare medical conditions to hobbyist networks. These digital connections can be just as valuable as physical ones, particularly for individuals who feel isolated in their immediate surroundings.\n\nThe key, I believe, lies in mindful usage. When social media supplements rather than replaces face-to-face interaction, it enhances relationships rather than harming them. Setting boundaries — such as designating phone-free meal times or limiting daily usage — can help individuals reap the benefits of digital connectivity without sacrificing the quality of in-person relationships.\n\nIn conclusion, while social media poses genuine risks to relationships, these risks are manageable with conscious effort. When used thoughtfully, social media can actually enrich our connections with others, bridging distances and building communities in ways that were never before possible.",
            keyPoints: ["Balanced thesis acknowledging both sides", "Specific example of 'phubbing'", "Positive example of long-distance communication", "Practical suggestion of mindful usage", "Strong conclusion with nuanced view", "250+ words"]
        },
        {
            id: "wt4",
            type: "Task 2",
            level: "C1",
            prompt: "Many cities are investing in public transportation. Discuss the advantages and disadvantages of this trend. Do you think the benefits outweigh the drawbacks?",
            modelAnswer: "As urban populations swell and environmental concerns intensify, cities worldwide are making unprecedented investments in public transportation infrastructure. While this trend offers substantial benefits in terms of environmental sustainability and social equity, it also presents significant financial and practical challenges. In my assessment, the advantages decisively outweigh the drawbacks, provided that investments are strategically planned.\n\nThe environmental benefits of robust public transportation systems are compelling. A single bus can replace dozens of private vehicles, dramatically reducing carbon emissions and air pollution. Moreover, electrified rail systems produce zero direct emissions, making them among the most environmentally efficient modes of mass transit available. Cities like Tokyo and Copenhagen have demonstrated that comprehensive public transport networks can significantly reduce a city's carbon footprint while maintaining high mobility standards.\n\nFrom a social perspective, public transportation promotes equity by providing affordable mobility to those who cannot drive or afford private vehicles — the elderly, students, low-income workers, and people with disabilities. This access is not merely a convenience; it is a prerequisite for employment, education, and healthcare access. Furthermore, reducing car dependency can reclaim urban space currently devoted to parking lots and roads, creating opportunities for parks, pedestrian zones, and cycling infrastructure that enhance quality of life.\n\nNevertheless, the drawbacks warrant serious consideration. The financial cost of constructing and maintaining public transportation infrastructure is enormous, often running into billions of dollars. These projects frequently experience cost overruns and delays, placing strain on public budgets. Additionally, during construction, disruption to traffic and local businesses can be severe, sometimes lasting years. There is also the challenge of last-mile connectivity — public transport may get passengers to a general area, but not to their precise destination, particularly in suburban or rural settings.\n\nDespite these challenges, the long-term benefits of investing in public transportation are undeniable. The environmental, social, and economic returns far exceed the initial investment over time. Moreover, as technology advances — with innovations like autonomous vehicles and integrated mobility-as-a-service platforms — many current limitations will diminish. The key is thoughtful urban planning that integrates multiple transport modes, anticipates future growth, and prioritizes accessibility for all citizens.",
            keyPoints: ["Clear position stated in thesis", "Environmental arguments with specific city examples", "Social equity perspective", "Acknowledges financial and practical drawbacks", "Forward-looking conclusion with technology consideration", "Advanced vocabulary throughout"]
        }
    ],

    // Grammar exercises
    grammar: [
        {
            id: "g1",
            title: "Articles (a/an/the)",
            level: "B1",
            topic: "articles",
            type: "fill_blank",
            instructions: "Fill in the blank with the correct article (a, an, the, or leave blank for no article).",
            questions: [
                { sentence: "I need to buy ___ new laptop for my studies.", answer: "a", hint: "Consonant sound" },
                { sentence: "She is ___ honest person who always tells the truth.", answer: "an", hint: "Vowel sound" },
                { sentence: "___ sun rises in the east.", answer: "The", hint: "Unique object" },
                { sentence: "I love playing ___ piano in my free time.", answer: "the", hint: "Musical instruments" },
                { sentence: "___ knowledge is power.", answer: "", hint: "Abstract noun - no article needed" },
                { sentence: "He went to ___ hospital to visit his friend.", answer: "the", hint: "Visiting, not as patient" },
                { sentence: "She is ___ best student in our class.", answer: "the", hint: "Superlative" },
                { sentence: "I would like ___ orange juice, please.", answer: "an", hint: "Vowel sound" }
            ]
        },
        {
            id: "g2",
            title: "Conditionals",
            level: "B2",
            topic: "conditionals",
            type: "multiple_choice",
            instructions: "Choose the correct verb form to complete each conditional sentence.",
            questions: [
                { q: "If I ___ rich, I would travel the world.", options: ["am", "were", "had been", "will be"], answer: 1, explanation: "Second conditional: unreal present/future. Use 'were' for all subjects." },
                { q: "If she ___ harder, she would have passed the exam.", options: ["studied", "had studied", "studies", "would study"], answer: 1, explanation: "Third conditional: unreal past. Use past perfect in the if-clause." },
                { q: "If you heat ice, it ___.", options: ["melts", "will melt", "melted", "would melt"], answer: 0, explanation: "Zero conditional: general truths. Both clauses use present simple." },
                { q: "If I ___ you, I would apologize immediately.", options: ["am", "was", "were", "had been"], answer: 2, explanation: "Second conditional with 'were' (subjunctive mood)." },
                { q: "Unless you ___ now, you'll miss the train.", options: ["leave", "will leave", "left", "would leave"], answer: 0, explanation: "Unless = if not. First conditional: present simple in if-clause." },
                { q: "If he ___ told me, I would have helped.", options: ["has", "had", "have", "would have"], answer: 1, explanation: "Third conditional: past perfect in if-clause." }
            ]
        },
        {
            id: "g3",
            title: "Error Correction",
            level: "B2",
            topic: "error_correction",
            type: "error_correction",
            instructions: "Each sentence contains one grammar error. Identify and correct it.",
            questions: [
                { sentence: "She don't like coffee in the morning.", error: "don't", correction: "doesn't", explanation: "Third person singular requires 'doesn't'" },
                { sentence: "I have been to London since three years.", error: "since", correction: "for", explanation: "Use 'for' with duration, 'since' with a point in time" },
                { sentence: "The informations you gave me were very helpful.", error: "informations", correction: "information", explanation: "'Information' is uncountable, no plural form" },
                { sentence: "He suggested me to take the job.", error: "me to take", correction: "that I take / taking", explanation: "Suggest + gerund or that-clause, not infinitive" },
                { sentence: "I am living here since 2010.", error: "am living", correction: "have been living", explanation: "Present perfect continuous for actions starting in the past and continuing" },
                { sentence: "Despite of the rain, we went for a walk.", error: "Despite of", correction: "Despite", explanation: "Despite is never followed by 'of'. 'In spite of' is the alternative" },
                { sentence: "She is more taller than her brother.", error: "more taller", correction: "taller", explanation: "Double comparative — don't use 'more' with '-er' forms" },
                { sentence: "I look forward to see you soon.", error: "to see", correction: "to seeing", explanation: "'Look forward to' is followed by a gerund" }
            ]
        },
        {
            id: "g4",
            title: "Sentence Transformation",
            level: "C1",
            topic: "transformation",
            type: "fill_blank",
            instructions: "Complete the second sentence so it means the same as the first, using the word in brackets.",
            questions: [
                { sentence: "It's possible that she will come to the party. (might)", answer: "She might come to the party", hint: "Use 'might' for possibility" },
                { sentence: "I have never seen such a beautiful sunset. (ever)", answer: "This is the most beautiful sunset I have ever seen", hint: "Superlative + ever" },
                { sentence: "They are building a new bridge. (being)", answer: "A new bridge is being built", hint: "Passive voice with present continuous" },
                { sentence: "I prefer tea to coffee. (rather)", answer: "I would rather have tea than coffee", hint: "Would rather + base verb" },
                { sentence: "He didn't study, so he failed. (if)", answer: "If he had studied, he would not have failed", hint: "Third conditional" },
                { sentence: "People say that he is a genius. (said)", answer: "He is said to be a genius", hint: "Passive reporting structure" }
            ]
        },
        {
            id: "g5",
            title: "Prepositions",
            level: "B2",
            topic: "prepositions",
            type: "multiple_choice",
            instructions: "Choose the correct preposition to complete each sentence.",
            questions: [
                { q: "She is very good ___ mathematics.", options: ["at", "in", "on", "with"], answer: 0, explanation: "Good 'at' something — standard collocation" },
                { q: "I'm responsible ___ managing the team.", options: ["for", "of", "with", "to"], answer: 0, explanation: "Responsible 'for' + gerund/noun" },
                { q: "He insisted ___ paying for dinner.", options: ["in", "on", "at", "for"], answer: 1, explanation: "Insist 'on' + gerund" },
                { q: "The meeting has been postponed ___ next week.", options: ["at", "in", "to", "for"], answer: 2, explanation: "Postponed 'to' a specific time" },
                { q: "She accused him ___ stealing her idea.", options: ["of", "for", "with", "about"], answer: 0, explanation: "Accuse someone 'of' something" },
                { q: "I'm tired ___ listening to your excuses.", options: ["from", "of", "with", "about"], answer: 1, explanation: "Tired 'of' = fed up with" }
            ]
        },
        {
            id: "g6",
            title: "Passive Voice",
            level: "B2",
            topic: "passive",
            type: "multiple_choice",
            instructions: "Choose the correct passive voice form for each sentence.",
            questions: [
                { q: "The report ___ by the committee last week.", options: ["written", "was written", "has written", "writes"], answer: 1, explanation: "Past simple passive: was/were + past participle" },
                { q: "New drugs ___ to treat the disease at the moment.", options: ["are developed", "are being developed", "were developed", "will be develop"], answer: 1, explanation: "Present continuous passive: am/is/are + being + past participle" },
                { q: "The announcement ___ by the time we arrived.", options: ["made", "had been made", "was being made", "has been made"], answer: 1, explanation: "Past perfect passive: had been + past participle" },
                { q: "This museum ___ in 1892.", options: ["was founded", "founded", "has been founded", "is founded"], answer: 0, explanation: "Historical fact: past simple passive" },
                { q: "The results ___ before the end of the year.", options: ["will announce", "will be announce", "will be announced", "are announced"], answer: 2, explanation: "Future passive: will be + past participle" },
                { q: "I ___ to wait for over an hour.", options: ["was made", "made", "was making", "had made"], answer: 0, explanation: "Causative passive with 'make': was made to + infinitive" }
            ]
        },
        {
            id: "g7",
            title: "Modal Verbs (Advanced)",
            level: "C1",
            topic: "modals",
            type: "multiple_choice",
            instructions: "Choose the correct modal verb to match the meaning indicated.",
            questions: [
                { q: "She ___ be the new manager — I saw her name on the door. (deduction)", options: ["should", "must", "can", "would"], answer: 1, explanation: "'Must' expresses logical deduction about the present" },
                { q: "You ___ have told me earlier — I could have helped! (past criticism)", options: ["could", "should", "might", "would"], answer: 1, explanation: "'Should have' + past participle = past criticism or regret" },
                { q: "He ___ speak three languages when he was twelve. (past ability)", options: ["could", "can", "may", "should"], answer: 0, explanation: "'Could' is used for past general ability" },
                { q: "This ___ be the right address — it doesn't look familiar. (doubt)", options: ["mustn't", "can't", "won't", "shouldn't"], answer: 1, explanation: "'Can't' expresses strong negative deduction" },
                { q: "You ___ wear a tie at the interview — it's optional. (no obligation)", options: ["don't have to", "mustn't", "can't", "shouldn't"], answer: 0, explanation: "'Don't have to' = no obligation; 'mustn't' = prohibition" },
                { q: "I ___ be the one to tell you this, but she resigned. (reluctance)", options: ["might", "ought to", "hate to", "would"], answer: 2, explanation: "'Hate to' expresses reluctance before delivering news" }
            ]
        },
        {
            id: "g8",
            title: "Relative Clauses",
            level: "C1",
            topic: "relative_clauses",
            type: "fill_blank",
            instructions: "Complete with the correct relative pronoun (who, whom, whose, which, that, or — for nothing).",
            questions: [
                { sentence: "The scientist ___ discovered penicillin was Alexander Fleming.", answer: "who", hint: "Subject relative pronoun for a person" },
                { sentence: "The book ___ I recommended has been sold out.", answer: "that / which", hint: "Object relative pronoun for a thing" },
                { sentence: "The colleague ___ laptop I borrowed has returned.", answer: "whose", hint: "Possessive relative pronoun" },
                { sentence: "The city ___ I grew up is famous for its cuisine.", answer: "where / in which", hint: "Relative adverb of place" },
                { sentence: "She is the only student ___ passed with distinction.", answer: "who / that", hint: "After 'only', both who/that work" },
                { sentence: "Climate change, ___ affects the whole planet, is a global priority.", answer: "which", hint: "Non-defining clause — use 'which', never 'that'" }
            ]
        }
    ]
};

// SRS (Spaced Repetition System) algorithm based on SM-2
const SRS = {
    /**
     * Calculate next review interval using SM-2 algorithm
     * @param {number} quality - 0-5 rating (0=complete fail, 5=perfect)
     * @param {number} repetitions - current repetition count
     * @param {number} interval - current interval in days
     * @param {number} easeFactor - ease factor (minimum 1.3)
     * @returns {object} - { repetitions, interval, easeFactor, dueDate }
     */
    calculate(quality, repetitions, interval, easeFactor) {
        quality = Math.max(0, Math.min(5, quality));
        
        if (quality < 3) {
            // Failed - reset repetitions
            repetitions = 0;
            interval = 1;
        } else {
            // Passed
            repetitions += 1;
            if (repetitions === 1) {
                interval = 1;
            } else if (repetitions === 2) {
                interval = 6;
            } else {
                interval = Math.round(interval * easeFactor);
            }
        }
        
        // Update ease factor
        easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
        if (easeFactor < 1.3) easeFactor = 1.3;
        
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + interval);
        
        return {
            repetitions,
            interval,
            easeFactor,
            dueDate: dueDate.toISOString()
        };
    },

    // Get all words due for review
    getDueCards() {
        const progress = VocabProgress.load();
        const now = new Date().toISOString();
        return progress.cards.filter(c => c.dueDate <= now);
    },

    // Get new words not yet studied
    getNewCards(limit = 10) {
        const progress = VocabProgress.load();
        const studied = new Set(progress.cards.map(c => c.word));
        const all = [...VOCAB_DATA.b2, ...VOCAB_DATA.c1, ...VOCAB_DATA.phrasal, ...VOCAB_DATA.collocations, ...(VOCAB_DATA.idioms || [])];
        return all.filter(w => !studied.has(w.word)).slice(0, limit);
    }
};

// Vocabulary progress tracking with localStorage
const VocabProgress = {
    storageKey: "english_vocab_srs",

    load() {
        try {
            const data = JSON.parse(localStorage.getItem(this.storageKey));
            if (data) return data;
        } catch (e) {}
        return { cards: [], totalStudied: 0, correctCount: 0, streak: 0, lastStudyDate: null };
    },

    save(data) {
        localStorage.setItem(this.storageKey, JSON.stringify(data));
    },

    addCard(word, quality = 3) {
        const data = this.load();
        const existing = data.cards.find(c => c.word === word);
        
        if (existing) {
            const result = SRS.calculate(quality, existing.repetitions, existing.interval, existing.easeFactor);
            Object.assign(existing, result);
            existing.lastReviewed = new Date().toISOString();
        } else {
            const result = SRS.calculate(quality, 0, 0, 2.5);
            data.cards.push({
                word,
                ...result,
                lastReviewed: new Date().toISOString()
            });
            data.totalStudied++;
        }
        
        if (quality >= 3) data.correctCount++;
        
        // Update streak
        const today = new Date().toDateString();
        if (data.lastStudyDate !== today) {
            const yesterday = new Date(Date.now() - 86400000).toDateString();
            if (data.lastStudyDate === yesterday) {
                data.streak++;
            } else {
                data.streak = 1;
            }
            data.lastStudyDate = today;
        }
        
        this.save(data);
        return data;
    },

    getStats() {
        const data = this.load();
        const now = new Date().toISOString();
        const due = data.cards.filter(c => c.dueDate <= now).length;
        const mastered = data.cards.filter(c => c.repetitions >= 3 && c.interval >= 21).length;
        return {
            total: data.cards.length,
            due: due,
            mastered: mastered,
            studying: data.cards.length - mastered,
            streak: data.streak,
            accuracy: data.totalStudied > 0 ? Math.round(data.correctCount / data.totalStudied * 100) : 0
        };
    }
};
