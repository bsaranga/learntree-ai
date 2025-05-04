'use client'

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const longDummyText = `For more than 200 years, beginning in the 1640s, the Japanese policy of seclusion ("sakoku") forbade contacts with the outside world and prohibited the construction of ocean-going ships on pain of death.[11] Contacts were maintained, however, with the Dutch through the port of Nagasaki, the Chinese also through Nagasaki and the Ryukyus and Korea through intermediaries with Tsushima. The study of Western sciences, called "rangaku" through the Dutch enclave of Dejima in Nagasaki led to the transfer of knowledge related to the Western technological and scientific revolution which allowed Japan to remain aware of naval sciences, such as cartography, optics and mechanical sciences. Seclusion, however, led to the loss of any naval and maritime traditions the nation possessed.[5]
                Apart from Dutch trade ships, no other Western vessels were allowed to enter Japanese ports. A notable exception was during the Napoleonic wars when neutral ships flew the Dutch flag. Frictions with the foreign ships, however, started from the beginning of the 19th century. The Nagasaki Harbour Incident involving HMS Phaeton in 1808, and other subsequent incidents in the following decades, led the shogunate to enact an Edict to Repel Foreign Vessels. Western ships, which were increasing their presence around Japan due to whaling and the trade with China, began to challenge the seclusion policy.[citation needed]
                The Morrison Incident in 1837 and news of China's defeat during the Opium War led the shogunate to repeal the 1825 law to repel the foreign ships, and instead to adopt the 1842 Edict for the Provision of Firewood and Water that recognized the need to provide basic provisions for the visiting foreign ships.[12] The shogunate also began to strengthen the nation's coastal defenses. Many Japanese realized that traditional ways would not be sufficient to repel further intrusions, and western knowledge was utilized through the Dutch at Dejima to reinforce Japan's capability to repel the foreigners; field guns, mortars, and firearms were obtained, and coastal defenses reinforced. Numerous attempts to open Japan ended in failure, in part to Japanese resistance, until the early 1850s.[12]
                As a part of the effort to strengthen coastal defense, western-style sailship Sōshun Maru, a small twin-mast military vessel with 22 oars, two mortar and six Japanese made Carronade-like smoothbore guns,[13] length of 16.7m and beam of 3.9m, was built in 1849. Sōshun Maru was lost in a fire in 1850, but the design was mostly copied by nine more vessels for the protection of Edo Bay by 1853, mostly under Uraga regional office of the government manned by samurais from Aizu Han.[14]
                During 1853 and 1854, American warships under the command of Commodore Matthew Perry, entered Edo Bay and made demonstrations of force requesting trade negotiations. After two hundred years of seclusion, the 1854 Convention of Kanagawa led to the opening of Japan to international trade and interaction. This was soon followed by the 1858 Treaty of Amity and Commerce and treaties with other powers.
                As soon as Japan opened up to foreign influences, the Tokugawa shogunate recognized the vulnerability of the country from the sea and initiated an active policy of assimilation and adoption of Western naval technologies.[15] In 1855, with Dutch assistance, the shogunate acquired its first steam warship, Kankō Maru, and began using it for training, establishing a Naval Training Center at Nagasaki.[15]
                Samurai such as the future Admiral Enomoto Takeaki (1836–1908) was sent by the shogunate to study in the Netherlands for several years.[15] On 8 May 1857, another Naval Training Center was completed in Edo, and the school relocated to this new facility in Tsukiji.[16] In 1857 the shogunate acquired its first screw-driven steam warship Kanrin Maru and used it as an escort for the 1860 Japanese delegation to the United States. In 1865 the French naval engineer Léonce Verny was hired to build Japan's first modern naval arsenals, at Yokosuka and Nagasaki.[17]
                The shogunate also allowed and then ordered various domains to purchase warships and to develop naval fleets,[18] Satsuma, especially, had petitioned the shogunate to build modern naval vessels.[15] A naval center had been set up by the Satsuma domain in Kagoshima, students were sent abroad for training and a number of ships were acquired.[15] The domains of Chōshū, Hizen, Tosa and Kaga joined Satsuma in acquiring ships.[18] These naval elements proved insufficient during the Royal Navy's Bombardment of Kagoshima in 1863 and the Allied bombardments of Shimonoseki in 1863–64.[15]
                By the mid-1860s the shogunate had a fleet of eight warships and thirty-six auxiliaries.[18] Satsuma (which had the largest domain fleet) had nine steamships,[19] Choshu had five ships plus numerous auxiliary craft, Kaga had ten ships and Chikuzen eight.[19] Numerous smaller domains also had acquired a number of ships. However, these fleets resembled maritime organizations rather than actual navies with ships functioning as transports as well as combat vessels;[15] they were also manned by personnel who lacked experienced seamanship except for coastal sailing and who had virtually no combat training.`

const TabStates = {
    "chat": "chat",
    "explanation": "explanation",
}

export default function TabbedPanel() {
    return (
        <Tabs defaultValue={TabStates.explanation} className="w-full h-screen overflow-hidden">
            <div className="w-full flex justify-center py-2">
                <TabsList>
                    <TabsTrigger value={TabStates.chat}>Chat</TabsTrigger>
                    <TabsTrigger value={TabStates.explanation}>Explanation</TabsTrigger>
                </TabsList>
            </div>
            <TabsContent className="overflow-y-scroll" value={TabStates.chat}>
                <div className="flex flex-col h-[calc(100%-5px)] px-6">
                    <div className="flex-1">
                        {[
                            { type: "user", message: "Hello, how are you?" },
                            { type: "bot", message: "I'm just a bot, but I'm here to help!" },
                            { type: "user", message: "Can you tell me about AI?" },
                            { type: "bot", message: "AI stands for Artificial Intelligence, which is the simulation of human intelligence in machines." },
                            { type: "user", message: "What is machine learning?" },
                            { type: "bot", message: "Machine learning is a subset of AI that involves training algorithms to learn patterns from data." },
                            { type: "user", message: "Can you explain deep learning?" },
                            { type: "bot", message: "Deep learning is a type of machine learning that uses neural networks with many layers to analyze data." },
                            { type: "user", message: "What is reinforcement learning?" },
                            { type: "bot", message: "Reinforcement learning is a type of machine learning where agents learn by interacting with an environment to maximize rewards." },
                            { type: "user", message: "What is supervised learning?" },
                            { type: "bot", message: "Supervised learning is a type of machine learning where models are trained on labeled data." },
                            { type: "user", message: "What is unsupervised learning?" },
                            { type: "bot", message: "Unsupervised learning is a type of machine learning where models find patterns in unlabeled data." },
                            { type: "user", message: "What is natural language processing?" },
                            { type: "bot", message: "Natural language processing (NLP) is a field of AI focused on enabling machines to understand and process human language." },
                            { type: "user", message: "What is computer vision?" },
                            { type: "bot", message: "Computer vision is a field of AI that enables machines to interpret and make decisions based on visual data." },
                            { type: "user", message: "What is a neural network?" },
                            { type: "bot", message: "A neural network is a series of algorithms that mimic the operations of a human brain to recognize relationships in data." },
                            { type: "user", message: "What is a chatbot?" },
                            { type: "bot", message: "A chatbot is an AI application designed to simulate conversation with human users." },
                            { type: "user", message: "What is the Turing Test?" },
                            { type: "bot", message: "The Turing Test is a measure of a machine's ability to exhibit intelligent behavior indistinguishable from a human." },
                        ].map((chat, index) => (
                            <div
                                key={index}
                                className={`my-2 flex ${chat.type === "user" ? "justify-end" : "justify-start"}`}
                            >
                                <div
                                    className={`px-4 py-2 rounded-lg text-sm ${
                                        chat.type === "user" ? "bg-blue-500 text-white" : "bg-gray-200 text-black"
                                    }`}
                                >
                                    {chat.message}
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="sticky bottom-0 bg-white pb-4 mt-6 flex items-center">
                        <input
                            type="text"
                            placeholder="Type your message..."
                            className="flex-1 px-4 py-3 text-sm border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <button
                            className="px-4 py-3 bg-blue-500 text-white text-sm font-medium rounded-r-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            Send
                        </button>
                    </div>
                </div>
            </TabsContent>
            <TabsContent className="overflow-y-scroll" value={TabStates.explanation}>
                <div className="sticky top-0 bg-white z-10">
                    <div className="flex flex-col px-6 pb-4">
                        <div className="text-lg font-bold">This is an explanation...</div>
                        <div className="flex mt-2 items-center">
                            {[
                                "https://www.google.com",
                                "https://www.github.com",
                                "https://www.microsoft.com",
                                "https://www.stackoverflow.com",
                            ].map((url, index) => (
                                <a
                                    key={url}
                                    href={url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-6 h-6 rounded-full overflow-hidden flex items-center justify-center border border-gray-300"
                                    style={{
                                        marginLeft: index === 0 ? 0 : '-8px', // Overlap the icons slightly
                                    }}
                                >
                                    <img
                                        src={`https://www.google.com/s2/favicons?sz=64&domain_url=${url}`}
                                        alt="favicon"
                                        className="w-full h-full bg-white"
                                    />
                                </a>
                            ))}
                            <span className="ml-[0.75rem] text-sm text-gray-600">
                                {`4 sources`}
                            </span>
                        </div>
                    </div>
                </div>
                <div className="px-6 pb-6 text-sm">
                    {longDummyText}
                </div>
            </TabsContent>
        </Tabs>
    )
}

// Reference
{/* <div id='outer' className="h-screen overflow-hidden">
            <div id='inner' className="overflow-y-scroll h-full px-6">
            
            </div>
        </div> */}