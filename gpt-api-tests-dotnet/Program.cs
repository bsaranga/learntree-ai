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

var body = new {
    model = Model,
    messages = new List<dynamic> {
        new {
            role = "system",
            content = "When a list of words/phrases are provided, treat them as a precursor and list further sub-topics, concepts and that depend on the given word(s) of the domain which is the last element of the list. Results should be lower case comma separated values only."
        },
        new {
            role = "user",
            content = "[atom, physics]"
        }
    },
    temperature = 0.1,
    stream = true
};

var timer = new Stopwatch();
var cts = new CancellationTokenSource();
var token = cts.Token;

var serializedBody = JsonConvert.SerializeObject(body);
var httpContent = new StringContent(serializedBody, System.Text.Encoding.UTF8, "application/json");

timer.Start();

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
                        Console.Write(objay["content"]);
                    }
                }
            }
        } else break;
    }
};

timer.Stop();
Console.WriteLine("\n" + timer.ElapsedMilliseconds + "ms");