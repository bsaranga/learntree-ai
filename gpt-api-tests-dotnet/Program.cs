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
            role = "user",
            content = "Hello"
        }
    },
    temperature = 0.7,
    stream = true
};

var serializedBody = JsonConvert.SerializeObject(body);
var httpContent = new StringContent(serializedBody, System.Text.Encoding.UTF8, "application/json");

using(var response = await httpClient.PostAsync(URI, httpContent)) {
    
    using (var streamReader = new StreamReader(response.Content.ReadAsStream()))
    {
        while (!streamReader.EndOfStream)
        {
            var message = await streamReader.ReadLineAsync();
            if (message!.Any()) {
                var jsonChunk = $"{message?.Substring(6)}";
                if (jsonChunk != "[DONE]") {
                    var deserialized = JsonConvert.DeserializeObject<dynamic>(jsonChunk)!;
                    var objay = (JObject) deserialized?.choices[0].delta!;
                    if (objay.Count > 0) {
                        Console.Write(objay["content"]);
                    }
                }
            }
        }
    }
};