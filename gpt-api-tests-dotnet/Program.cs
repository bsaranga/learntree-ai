using System.Diagnostics;
using System.Text;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;

const string OrganizationID = "org-0trgna6TKUq0XTWAXRQ8i9nu";
const string API_Key = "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";
const string Model = "gpt-3.5-turbo";
const string URI = "https://api.openai.com/v1/chat/completions";

var httpClient = new HttpClient();
httpClient.DefaultRequestHeaders.Add("Authorization", $"Bearer {API_Key}");
httpClient.DefaultRequestHeaders.Add("OpenAI-Organization", OrganizationID);

string[] sys_queries = new string[] {
    "When a list of words/phrases are provided, treat them as a precursor and list further sub-topics, constituent topics, key words of the definition of the given word(s)/phrase for the domain which is the last element of the list. Results should be lower case comma separated values only.",
    "When a list of words/phrases are provided, give related words/key-words or phrases, for a concept map as comma separated values for the given domain which is the last element of the list."
    };

var body = new {
    model = Model,
    messages = new List<dynamic> {
        new {
            role = "system",
            content = sys_queries[1]
        },
        new {
            role = "user",
            content = "[golgi apparatus, biology]"
        }
    },
    temperature = 0.5,
    stream = true,
};

var timer = new Stopwatch();
var cts = new CancellationTokenSource();
var token = cts.Token;

var serializedBody = JsonConvert.SerializeObject(body);
var httpContent = new StringContent(serializedBody, System.Text.Encoding.UTF8, "application/json");

timer.Start();

string? readBuffer = "";
List<string> topics = new List<string>();

using(var response = await httpClient.SendAsync(new HttpRequestMessage(HttpMethod.Post, URI){ Content = httpContent }, HttpCompletionOption.ResponseHeadersRead, token)) {
    
    var stream = await response.Content.ReadAsStreamAsync();
    var buffer = new byte[4096];
    while (!token.IsCancellationRequested)
    {
        var readCount = await stream.ReadAsync(buffer, 0, buffer.Length, token);
        if (readCount > 0)
        {
            var data = Encoding.UTF8.GetString(buffer, 0, readCount);
            foreach (var item in data.Split('\n').Where(d => !string.IsNullOrEmpty(d)))
            {
                var jsonChunk = $"{item?.Substring(6)}";
                if (jsonChunk != "[DONE]") {
                    var deserialized = JsonConvert.DeserializeObject<dynamic>(jsonChunk)!;
                    var objay = (JObject) deserialized?.choices[0].delta!;
                    if (objay.Count > 0) {
                        var readChunk = objay["content"]?.ToString();
                        if (readChunk != ",") {
                            readBuffer += readChunk;
                        } else {
                            topics.Add(readBuffer);
                            Console.WriteLine(readBuffer.Trim());
                            readBuffer = "";
                        }
                        //Console.Write(objay["content"]);
                    }
                }
            }
        } else break;
    }
};

timer.Stop();
Console.WriteLine("\n" + timer.ElapsedMilliseconds + "ms");