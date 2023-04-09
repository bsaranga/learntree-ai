import { Configuration, OpenAIApi } from "openai";

const configuration = new Configuration({
    organization: "org-0trgna6TKUq0XTWAXRQ8i9nu",
    apiKey: "",
});

const openai = new OpenAIApi(configuration);

console.time('gpt');

const response = await openai.createChatCompletion({
    model: "gpt-3.5-turbo",
    messages: [{
        "role": 'system',
        "content": `When a list is provided, treat the first element as the concept, and the second element as the field or domain, find many related sub-concepts for the given concept in the given field/domain and return a JSON string with the following schema,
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
        }`
    },
        {
            "role": 'user',
            'content': '[chlorophyll, physics]'
    }],
    temperature: 0.7
})

const content = response.data.choices[0].message.content;
console.log(content)

console.timeEnd('gpt')