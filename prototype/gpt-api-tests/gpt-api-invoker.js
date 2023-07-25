import { Configuration, OpenAIApi } from "openai";

const configuration = new Configuration({
    organization: "org-0trgna6TKUq0XTWAXRQ8i9nu",
    apiKey: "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",
});

const openai = new OpenAIApi(configuration);
const queries = [
    `When a list is provided, treat the first element as the concept, and the second element as the field or domain, find many related sub-concepts for the given concept in the given field/domain and return a JSON string with the following schema,
        {
            nodes: [
                {
                    id: number,
                    name: string'
                }
            ],
            edges: [
                {
                    id: number,
                    source: number,
                    target: number,
                    label: string
                }
            ]
        }`,
    `When a list of words/phrases are provided, treat them as a precursor and list related sub-topics, concepts and other topics that depend on the given word(s) related to the domain which is the last element of the list as comma separated values only.`
]

async function getListOfRelatedConcepts(listOfWords, domain) {
    console.time('getListOfRelatedConcepts-diag');
    const sys_query = `When a list of words/phrases are provided, treat them as a precursor and list further sub-topics, concepts and that depend on the given word(s) of the domain which is the last element of the list. Results should be lower case comma separated values only.`;
    const userInput = [].concat(listOfWords).concat(domain);

    const response = await openai.createChatCompletion({
        model: "gpt-3.5-turbo",
        messages: [{
            "role": 'system',
            "content": sys_query
        },
            {
                "role": 'user',
                'content': `${userInput}`
        }],
        temperature: 0.7
    })

    const content = response.data.choices[0].message.content;
    console.log(content);
    console.timeEnd('getListOfRelatedConcepts-diag');
}

async function explain(listOfWords, domain, level) {
    console.time('explain-diag');
    const sys_query = `Explain or define the given word/phrase related to the domain of ${domain} at the level of ${level}. Include any equations as latex or katex.`;
    const userInput = [].concat(listOfWords);

    const response = await openai.createChatCompletion({
        model: "gpt-3.5-turbo",
        messages: [{
            "role": 'system',
            "content": sys_query
        },
            {
                "role": 'user',
                'content': `${userInput}`
        }],
        temperature: 0.7
    })

    const content = response.data.choices[0].message.content;
    console.log(content);
    console.timeEnd('explain-diag');
}


(async () => {
    //await getListOfRelatedConcepts(['rotational momentum'], 'physics');
    await explain('maxwell\'s equations', 'physics', 'a researcher')
})()