using System.Text;
using learntree_ai_server.Hubs;
using learntree_ai_server.Models.RequestModels;
using learntree_ai_server.Models.ResponseModels.GPT;
using learntree_ai_server.Services.CorrelationService;
using learntree_ai_server.Utilities;
using Microsoft.AspNetCore.SignalR;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;

namespace learntree_ai_server.Services.QueryService
{
    public class QueryService
    {
        private readonly string? OrganizationId;
        private readonly string? Model;
        private readonly string? Uri;
        private readonly string? ApiKey;
        private readonly HttpClient httpClient;
        private readonly ILogger<QueryService> logger;
        private readonly IHubContext<QueryHub> HubContext;

        internal string? currentConnectionId;

        private readonly FlatJsonStreamParser parser;

        private readonly HubCorrelation correlator;

        public QueryService(ILogger<QueryService> logger, IConfiguration configuration, IHubContext<QueryHub> hubContext, HubCorrelation correlator)
        {
            this.correlator = correlator;
            this.logger = logger;
            this.HubContext = hubContext;
            OrganizationId = configuration["OrganizationId"];
            Model = configuration["Model"];
            Uri = configuration["GptCompletionUri"];
            ApiKey = configuration["APIKey"];

            httpClient = new HttpClient();
            httpClient.DefaultRequestHeaders.Add("Authorization", $"Bearer {ApiKey}");
            httpClient.DefaultRequestHeaders.Add("OpenAI-Organization", OrganizationId);

            parser = new FlatJsonStreamParser();
            parser.OnValueAdded += async (keyVal) =>
            {
                await HubContext.Clients.Group($"user_{currentConnectionId}").SendAsync("definitionsListener", $"{keyVal.First()}::{keyVal.Last()}");
                Console.WriteLine($"{keyVal.First()}::{keyVal.Last()}");
            };
        }

        public QueryService For (string connectionId)
        {
            this.currentConnectionId = connectionId;
            return this;
        }

        private readonly List<string> ExclusionList = new()
        {
            "i'msorry",
            "sorry",
            "iamsorry",
            "subtopic",
            "sub-topic",
            "sub-topics",
            "subtopics",
            "constituent-concept",
            "constituentconcept",
            "constituent-concepts",
            "constituentconcepts",
            "constituent-topic",
            "constituent-topics",
            "constituenttopic",
            "constituenttopics",
            "constituents",
            "constituent",
            "sub",
        };

        private readonly Dictionary<string, string> SystemQueries = new() {
            {"__sys1__", "When a list of words/phrases are provided, treat them as a precursor and list further sub-topics, constituent topics, key words of the definition of the given word(s)/phrase for the domain which is the last element of the list. Results should be lower case comma separated values only."},
            {"__sys2__", "When a word or phrase is provided in a list, give constituent concepts, sub-topics for a mind map as comma separated values (CSV) only for the given domain which is the last element of the list."},
            {"__sys3__", "When a phrase is provided in a list, give constituent concepts or sub-topics as comma separated values (CSV) only which belongs to the given domain which is the last element of the list."},
            {"__sys4__", "If there are equations, display as latex wrapped by $$"},
            {"__sys5__", "If there are lists, format as html lists wrapped by <ol></ol> tags"},
            {"__sys6__", @"1. If the query is scientific or mathematical in nature, include equations in the response as latex wrapped by $$.
 2. If the query is related to computing or code, include programming code in the response." },
            {"__sys7__", "Classify the query into a list of top-level disciplines. Output as comma-separated values only." },
            {"__sys8__", "Include equations in latex wrapped by $$" },
            {"__sys9__", "Include code wrapped by ```" }
        };

        private readonly Dictionary<string, Func<string, string, string>> UserQueries = new() {
            {"__usr1__", (string topic, string domain) => $"[{string.Join(", ", topic)} {domain}]"},
            {"__usr2__", (string topic, string domain) => $"For {string.Join(", ", topic)} give constituent concepts and/or sub-topic within the field of {domain} as comma separated values (CSV) only. Do not give long sentences."},
            {"__usr3__", (string topic, string domain) => $"Explain {string.Join(", ", topic)}within the field of {domain} as if I am five years old."},
            {"__usr4__", (string topic, string domain) => $"Explain {string.Join(", ", topic)}within the field of {domain}."},
            {"__usr5__", (string topic, string domain) => $"Explain {string.Join(", ", topic)}within the field of {domain}. Include equations as latex wrapped by $$."},
        };

        public async Task<ChatCompletion?> Chat(GPTRequestModel gptRequestModel) {
            
            string result;

            var serializedBody = JsonConvert.SerializeObject(gptRequestModel);
            var httpContent = new StringContent(serializedBody, System.Text.Encoding.UTF8, "application/json");
            var httpRequest = new HttpRequestMessage(HttpMethod.Post, Uri) {
                Content = httpContent
            };

            using (var response = await httpClient.SendAsync(httpRequest)) 
            {
                result = await response.Content.ReadAsStringAsync();
            }

            return JsonConvert.DeserializeObject<ChatCompletion>(result);
        }

        public async Task StandardExplanation(string connectionId, string topic, string domain, bool IncludeEquations, bool IncludeCode, CancellationToken cancellationToken) {
                        
            string userQuery = UserQueries["__usr4__"](topic, domain);
            
            string systemQuery = "";

            if (IncludeEquations && IncludeCode)
                systemQuery = $"{SystemQueries["__sys8__"]}.\n{SystemQueries["__sys9__"]}.";
            else if (IncludeEquations)
                systemQuery = $"{SystemQueries["__sys8__"]}.";
            else if (IncludeCode)
                systemQuery = $"{SystemQueries["__sys9__"]}.";

            userQuery += $" {systemQuery}";

            Console.WriteLine(userQuery);

            var body = new {
                model = Model,
                messages = new List<dynamic> {
                    new {
                        role = "user",
                        content = userQuery
                    }
                },
                temperature = 0.2,
                stream = true,
            };

            var serializedBody = JsonConvert.SerializeObject(body);
            var httpContent = new StringContent(serializedBody, System.Text.Encoding.UTF8, "application/json");
            var httpRequest = new HttpRequestMessage(HttpMethod.Post, Uri) {
                Content = httpContent
            };

            var httpCompletionOption = HttpCompletionOption.ResponseHeadersRead;

            using var response = await httpClient.SendAsync(httpRequest, httpCompletionOption, cancellationToken);
            var stream = await response.Content.ReadAsStreamAsync(cancellationToken);
            var buffer = new byte[4096];

            try
            {
                while (true)
                {
                    var readCount = await stream.ReadAsync(buffer, cancellationToken);
                    if (readCount > 0)
                    {
                        var data = Encoding.UTF8.GetString(buffer, 0, readCount);
                        foreach (var item in data.Split('\n').Where(d => !string.IsNullOrEmpty(d)))
                        {
                            var jsonChunk = $"{item?[6..]}";
                            if (jsonChunk != "[DONE]")
                            {
                                var deserialized = JsonConvert.DeserializeObject<dynamic>(jsonChunk)!;
                                var objay = (JObject)deserialized?.choices[0].delta!;
                                if (objay.Count > 0)
                                {
                                    var readChunk = objay["content"]?.ToString();
                                    await HubContext.Clients.Group($"user_{connectionId}").SendAsync("captureDescription", readChunk, cancellationToken);
                                }
                            }
                        }
                    }
                    else break;
                }
                Console.WriteLine("Done");

                var key = correlator.RemoveCorrelation(cancellationToken);
                await HubContext.Clients.Group($"user_{connectionId}").SendAsync("processCorrelation", $"REMOVE:{key}", cancellationToken: cancellationToken);
                correlator.ShowAllCancellationTokens();
            }
            catch (Exception ex)
            {
                this.logger.LogError(ex, "READ ERROR");
            }
        }

        public async Task ExplainLikeImFive(string connectionId, string topic, string domain) {
            
            Console.WriteLine(UserQueries["__usr3__"](topic, domain));

            var body = new {
                model = Model,
                messages = new List<dynamic> {
                    new {
                        role = "user",
                        content = UserQueries["__usr3__"](topic, domain)
                    }
                },
                temperature = 0.5,
                stream = true,
            };

            var serializedBody = JsonConvert.SerializeObject(body);
            var httpContent = new StringContent(serializedBody, System.Text.Encoding.UTF8, "application/json");
            var httpRequest = new HttpRequestMessage(HttpMethod.Post, Uri) {
                Content = httpContent
            };

            var httpCompletionOption = HttpCompletionOption.ResponseHeadersRead;

            using var response = await httpClient.SendAsync(httpRequest, httpCompletionOption);
            var stream = await response.Content.ReadAsStreamAsync();
            var buffer = new byte[4096];

            while (true)
            {
                var readCount = await stream.ReadAsync(buffer);
                if (readCount > 0)
                {
                    var data = Encoding.UTF8.GetString(buffer, 0, readCount);
                    foreach (var item in data.Split('\n').Where(d => !string.IsNullOrEmpty(d)))
                    {
                        var jsonChunk = $"{item?[6..]}";
                        if (jsonChunk != "[DONE]")
                        {
                            var deserialized = JsonConvert.DeserializeObject<dynamic>(jsonChunk)!;
                            var objay = (JObject)deserialized?.choices[0].delta!;
                            if (objay.Count > 0)
                            {
                                var readChunk = objay["content"]?.ToString();
                                await HubContext.Clients.Group($"user_{connectionId}").SendAsync("captureDescription", readChunk);
                            }
                        }
                    }
                }
                else break;
            }

            Console.WriteLine("Done");
        }

        public async Task GetRelatedTopics(string connectionId, string topic, string domain, CancellationToken? cancellationToken = null) {
            
            Console.WriteLine(UserQueries["__usr2__"](topic, domain));
            List<string> dataCollectionForExceptions = new List<string>();

            try
            {
                var body = new
                {
                    model = Model,
                    messages = new List<dynamic> {
                    new {
                        role = "user",
                        content = UserQueries["__usr2__"](topic, domain)
                    }
                },
                    temperature = 0.15,
                    stream = true,
                };

                var serializedBody = JsonConvert.SerializeObject(body);
                var httpContent = new StringContent(serializedBody, Encoding.UTF8, "application/json");
                var httpRequest = new HttpRequestMessage(HttpMethod.Post, Uri)
                {
                    Content = httpContent
                };
                var httpCompletionOption = HttpCompletionOption.ResponseHeadersRead;

                using var response = cancellationToken == null ? await httpClient.SendAsync(httpRequest, httpCompletionOption)
                                                                : await httpClient.SendAsync(httpRequest, httpCompletionOption, (CancellationToken)cancellationToken);
                var stream = await response.Content.ReadAsStreamAsync();
                var buffer = new byte[4096];
                string? readBuffer = "";

                while (true)
                {
                    var readCount = await stream.ReadAsync(buffer);
                    if (readCount > 0)
                    {
                        var data = Encoding.UTF8.GetString(buffer, 0, readCount);
                        dataCollectionForExceptions.Add(data);
                        foreach (var item in data.Split('\n').Where(d => !string.IsNullOrEmpty(d)))
                        {
                            var jsonChunk = $"{item?[6..]}";
                            if (jsonChunk != "[DONE]")
                            {
                                var deserialized = JsonConvert.DeserializeObject<dynamic>(jsonChunk)!;
                                JObject? objectJson = deserialized?.choices[0].delta;
                                if (objectJson != null && objectJson.ContainsKey("content"))
                                {
                                    var readChunk = objectJson["content"]?.ToString();
                                    if (readChunk != ",")
                                    {
                                        readBuffer += readChunk;
                                    }
                                    else
                                    {
                                        string wordStr = readBuffer.Trim();
                                        foreach (var str in wordStr.Split(','))
                                        {
                                            if (!ExclusionList.Contains(str.ToLower().Replace(" ", "")))
                                            {
                                                Console.WriteLine(str);
                                                if (!str.Contains(':'))
                                                    await HubContext.Clients.Group($"user_{connectionId}").SendAsync("captureWS", str);
                                            }
                                        }
                                        readBuffer = "";
                                    }
                                }
                            }
                        }
                    }
                    else break;
                }
                Console.WriteLine("Done");
                await HubContext.Clients.Group($"user_{connectionId}").SendAsync("captureWS", "__DONE__");
            }
            catch (Exception ex)
            {
                logger.LogError(ex, ex.Message);
                
                using (var streamWriter = new StreamWriter($"failure_logs/get_related_topics_{topic.Replace(" ", "")}_{domain.Replace(" ", "")}.txt"))
                {
                    foreach (var line in dataCollectionForExceptions)
                    {
                        await streamWriter.WriteLineAsync(line);
                    }
                }

                throw;
            }
        }

        public async Task<ChatCompletion?> Classifier(string query)
        {
            string classification;
            var body = new
            {
                model = Model,
                messages = new List<dynamic> {
                    new
                    {
                        role = "system",
                        content = SystemQueries["__sys7__"]
                    },
                    new {
                        role = "user",
                        content = query
                    }
                },
                temperature = 0.15,
            };

            var serializedBody = JsonConvert.SerializeObject(body);
            var httpContent = new StringContent(serializedBody, Encoding.UTF8, "application/json");
            var httpRequest = new HttpRequestMessage(HttpMethod.Post, Uri)
            {
                Content = httpContent
            };

            using (var response = await httpClient.SendAsync(httpRequest))
            {
                classification = await response.Content.ReadAsStringAsync();
            }

            return JsonConvert.DeserializeObject<ChatCompletion>(classification);
        }

        public async Task<ChatCompletion?> TestGPT() {
            string result;
            
            var body = new {
                model = Model,
                messages = new List<dynamic> {
                    new {
                        role = "user",
                        content = "Hello ChatGPT"
                    }
                },
                temperature = 0.7
            };

            var serializedBody = JsonConvert.SerializeObject(body);
            var httpContent = new StringContent(serializedBody, System.Text.Encoding.UTF8, "application/json");
            var httpRequest = new HttpRequestMessage(HttpMethod.Post, Uri) {
                Content = httpContent
            };

            using (var response = await httpClient.SendAsync(httpRequest)) 
            {
                result = await response.Content.ReadAsStringAsync();
            }

            return JsonConvert.DeserializeObject<ChatCompletion>(result);
        }

        public async Task GetDefinitions(string connectionId, string query, CancellationToken cancellationToken)
        {
            Console.WriteLine($"ConnectionId: {connectionId}\nQuery: {query}");

            try
            {
                if (!string.IsNullOrEmpty(connectionId) && !string.IsNullOrEmpty(query))
                {
                    var body = new
                    {
                        model = Model,
                        messages = new List<dynamic> {
                        new {
                            role = "user",
                            content = query
                        }
                    },
                        temperature = 0.1,
                        stream = true
                    };

                    var serializedBody = JsonConvert.SerializeObject(body);
                    var httpContent = new StringContent(serializedBody, System.Text.Encoding.UTF8, "application/json");
                    var httpRequest = new HttpRequestMessage(HttpMethod.Post, Uri)
                    {
                        Content = httpContent
                    };

                    var httpCompletionOption = HttpCompletionOption.ResponseHeadersRead;

                    using var response = await httpClient.SendAsync(httpRequest, httpCompletionOption, cancellationToken);
                    var stream = await response.Content.ReadAsStreamAsync(cancellationToken);
                    var buffer = new byte[4096];

                    while (true)
                    {
                        var readCount = await stream.ReadAsync(buffer);
                        var data = Encoding.UTF8.GetString(buffer, 0, readCount);
                        var filtered = data.Split('\n').Where(d => !string.IsNullOrEmpty(d));
                        foreach (var item in filtered)
                        {
                            var jsonChunk = item?[6..];
                            if (!string.IsNullOrEmpty(jsonChunk) && jsonChunk != "[DONE]")
                            {
                                var deserialized = JsonConvert.DeserializeObject<dynamic>(jsonChunk);
                                if (deserialized != null)
                                {
                                    var objay = (JObject)deserialized.choices[0].delta;
                                    if (objay.Count > 0)
                                    {
                                        var readChunk = objay["content"]?.ToString();
                                        await parser.ParseChunk(readChunk);
                                    }
                                }
                            }
                        }
                        if (readCount <= 0) break;
                    }

                    Console.WriteLine("Done");
                }
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "READ ERROR");
            }
        }
        public async Task<ChatCompletion?> GetPartsOfSpeech(string text)
        {
            string result;
            var body = new
            {
                model = Model,
                messages = new List<dynamic> {
                    new
                    {
                        role = "system",
                        content = "Provide output only as comma seperated values"
                    },
                    new
                    {
                        role = "system",
                        content = "Use the following parts of speech for the classification:\nadjective,adverb,noun,verb,proper-noun,interjection,conjunction,preposition,determiner,pronoun,punctuation,symbol,auxilary-verb"
                    },
                    new {
                        role = "user",
                        content = $"List parts of speech as CSV in order for the following text:\n\"{text}\""
                    }
                },
                temperature = 0.7
            };

            var serializedBody = JsonConvert.SerializeObject(body);
            var httpContent = new StringContent(serializedBody, Encoding.UTF8, "application/json");
            var httpRequest = new HttpRequestMessage(HttpMethod.Post, Uri)
            {
                Content = httpContent
            };

            using (var response = await httpClient.SendAsync(httpRequest))
            {
                result = await response.Content.ReadAsStringAsync();
            }

            return JsonConvert.DeserializeObject<ChatCompletion>(result);
        }
    }
}