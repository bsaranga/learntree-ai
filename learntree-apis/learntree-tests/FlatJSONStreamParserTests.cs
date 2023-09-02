using learntree_ai_server.Utilities;
using System.Text.RegularExpressions;
using Xunit.Abstractions;

namespace learntree_tests
{
    public class FlatJSONStreamParserTests
    {
        private readonly ITestOutputHelper testOutputHelper;

        public FlatJSONStreamParserTests(ITestOutputHelper testOutputHelper)
        {
            this.testOutputHelper = testOutputHelper;
        }

        [Theory]
        [InlineData("  { ")]
        [InlineData("  { aksjhdk")]
        public void DetectsBeginning(string chunk)
        {
            var parser = new FlatJsonStreamParser();
            var result = parser.ParseObjectBeginning(chunk);

            Assert.True(result);
        }

        [Theory]
        [InlineData("{ { asd")]
        [InlineData("{{ {  ")]
        [InlineData("  { {  asd")]
        [InlineData("  {  {  {    { sd ")]
        [InlineData("  { s { s {  { sd ")]
        public void FailsIfMoreThanOneStartOccurrence(string chunk)
        {
            var parser = new FlatJsonStreamParser();
            var result = parser.ParseObjectBeginning(chunk);

            Assert.False(result);
        }

        [Theory]
        [InlineData("}")]
        public void DetectsEnd(string chunk)
        {
            var parser = new FlatJsonStreamParser();
            var result = parser.ParseObjectEnd(chunk);

            Assert.True(result);
        }

        [Theory]
        [InlineData("sdd }}")]
        [InlineData(" asd }}}")]
        [InlineData("}}   ")]
        [InlineData(" }}}  ")]
        [InlineData(" da } } }  ")]
        [InlineData(" da } das} d}  ")]
        public void FailsIfMoreThanOneEndOccurrence(string chunk)
        {
            var parser = new FlatJsonStreamParser();
            var result = parser.ParseObjectEnd(chunk);

            Assert.False(result);
        }

        [Theory]
        [InlineData(true, new string[]
        {
            "",
            "{\n",
            " ",
            " \"",
            "Cell",
            "ular",
            " org",
            "anel",
            "les",
            "\":",
            " \"",
            "Struct",
            "ures",
            " within",
            " the",
            " cy",
            "topl",
            "asm",
            " that",
            " perform",
            " specific",
            " functions",
            "\",\n",
            " ",
            " \"",
            "Met",
            "abol",
            "ism",
            "\":",
            " \"",
            "Chem",
            "ical",
            " reactions",
            " that",
            " occur",
            " within",
            " the",
            " cy",
            "topl",
            "asm",
            "\",\n",
            " ",
            " \"",
            "Cell",
            " division",
            "\":",
            " \"",
            "Process",
            " of",
            " cell",
            " replication",
            " within",
            " the",
            " cy",
            "topl",
            "asm",
            "\",\n",
            " ",
            " \"",
            "C",
            "yt",
            "os",
            "keleton",
            "\":",
            " \"",
            "Network",
            " of",
            " protein",
            " fibers",
            " that",
            " provide",
            " structure",
            " to",
            " the",
            " cy",
            "topl",
            "asm",
            "\",\n",
            " ",
            " \"",
            "C",
            "yt",
            "os",
            "ol",
            "\":",
            " \"",
            "Fluid",
            " portion",
            " of",
            " the",
            " cy",
            "topl",
            "asm",
            "\",\n",
            " ",
            " \"",
            "En",
            "zym",
            "es",
            "\":",
            " \"",
            "Pro",
            "te",
            "ins",
            " that",
            " catal",
            "y",
            "ze",
            " chemical",
            " reactions",
            " within",
            " the",
            " cy",
            "topl",
            "asm",
            "\",\n",
            " ",
            " \"",
            "Rib",
            "osomes",
            "\":",
            " \"",
            "Org",
            "anel",
            "les",
            " that",
            " syn",
            "thesize",
            " proteins",
            " within",
            " the",
            " cy",
            "topl",
            "asm",
            "\",\n",
            " ",
            " \"",
            "Cy",
            "topl",
            "asm",
            "ic",
            " streaming",
            "\":",
            " \"",
            "Movement",
            " of",
            " cy",
            "topl",
            "asm",
            " within",
            " the",
            " cell",
            "\",\n",
            " ",
            " \"",
            "Cy",
            "topl",
            "asm",
            "ic",
            " in",
            "clusions",
            "\":",
            " \"",
            "Non",
            "-l",
            "iving",
            " substances",
            " within",
            " the",
            " cy",
            "topl",
            "asm",
            "\",\n",
            " ",
            " \"",
            "Cy",
            "topl",
            "asm",
            "ic",
            " membrane",
            "\":",
            " \"",
            "Boundary",
            " between",
            " the",
            " cy",
            "topl",
            "asm",
            " and",
            " the",
            " outside",
            " environment",
            "\",\n",
            " ",
            " \"",
            "Cy",
            "topl",
            "asm",
            "ic",
            " matrix",
            "\":",
            " \"",
            "G",
            "el",
            "-like",
            " substance",
            " that",
            " fills",
            " the",
            " cy",
            "topl",
            "asm",
            "ic",
            " space",
            "\"\n",
            "}",
        })]
        public void ParseChunkedJSON(bool _, string[] chunks)
        {
            var parser = new FlatJsonStreamParser();
            
            parser.OnValueAdded += async (keyVal) => testOutputHelper.WriteLine($"{keyVal.First()} : {keyVal.Last()}");

            foreach (var chunk in chunks)
            {
                parser.ParseChunk(chunk);
            }

            Assert.True(true);
        }

        [Fact]
        public async Task ParseChunkedJSON_with_data_1()
        {
            //".\","
            var parser = new FlatJsonStreamParser();
            parser.OnValueAdded += async (s) => testOutputHelper.WriteLine($"{s[0]}:{s[1]}");

            using (var streamReader = new StreamReader("test_data/sample_chunks_bad.txt", System.Text.Encoding.UTF8))
            {
                string? line;
                while ((line = await streamReader.ReadLineAsync()) != null)
                {
                    await parser.ParseChunk(line);
                }
            }

            Assert.True(parser.Keys.Count.Equals(parser.Values.Count));
        }

        [Theory]
        [InlineData("test_data/sample_chunks_bad.txt")]
        [InlineData("test_data/sample_chunks_bad2.txt")]
        [InlineData("test_data/sample_chunks_bad3.txt")]
        [InlineData("test_data/sample_chunks_bad4.txt")]
        [InlineData("test_data/sample_chunks_bad5.txt")]
        public async Task ParseChunkedJSON_with_previously_failed_data(string path)
        {
            var parser = new FlatJsonStreamParser();
            parser.OnValueAdded += async (s) => testOutputHelper.WriteLine($"{s[0]}:{s[1]}");

            using (var streamReader = new StreamReader(path, System.Text.Encoding.UTF8))
            {
                string? line;
                while ((line = await streamReader.ReadLineAsync()) != null)
                {
                    await parser.ParseChunk(line);
                }
            }

            Assert.True(parser.Keys.Count.Equals(parser.Values.Count));
        }

        [Theory]
        [InlineData("test_data/sample_chunks_good.txt")]
        [InlineData("test_data/sample_chunks_good_2.txt")]
        [InlineData("test_data/sample_chunks_good_3.txt")]
        [InlineData("test_data/sample_chunks_good_4.txt")]
        [InlineData("test_data/sample_chunks_good_5.txt")]
        public async Task ParseChunkedJSON_with_previously_passed_data(string path)
        {
            var parser = new FlatJsonStreamParser();
            parser.OnValueAdded += async (s) => testOutputHelper.WriteLine($"{s[0]}:{s[1]}");

            using (var streamReader = new StreamReader(path, System.Text.Encoding.UTF8))
            {
                string? line;
                while ((line = await streamReader.ReadLineAsync()) != null)
                {
                    await parser.ParseChunk(line);
                }
            }

            Assert.True(parser.Keys.Count.Equals(parser.Values.Count));
        }
    }
}