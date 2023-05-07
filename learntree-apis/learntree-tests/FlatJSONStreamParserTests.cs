using learntree_ai_server.Utilities;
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
        [InlineData("\"Prop")]
        [InlineData("\" P")]
        [InlineData("\" Psd")]
        [InlineData("\"5df45")]
        [InlineData("  \"prope")]
        [InlineData("       \"5df45")]
        [InlineData("\n\n\n\"")]
        public void ParsesChunkStartingWithDelimiter(string chunk)
        {
            var parser = new FlatJsonStreamParser();
            var result = parser.ParseDelimiterStart(chunk);

            Assert.True(result);
        }

        [Theory]
        [InlineData("a\"Prop")]
        [InlineData("sad\" P")]
        [InlineData("98798\" Psd")]
        [InlineData(" aushd u\"5df45")]
        [InlineData("0-9 0  ad \"prope")]
        [InlineData("..a/\"5df45")]
        public void FailsIfStartingDelimiterIsPrecededByOtherCharacters(string chunk)
        {
            var parser = new FlatJsonStreamParser();
            var result = parser.ParseDelimiterStart(chunk);

            Assert.False(result);
        }

        [Theory]
        [InlineData("Prop\"")]
        [InlineData("P \"")]
        [InlineData("Psd \"")]
        [InlineData("5df45\"")]
        [InlineData("  prope\"")]
        [InlineData("   5df45 \"")]
        [InlineData("   5df45 \"  ")]
        public void ParsesChunkEndingWithDelimiter(string chunk)
        {
            var parser = new FlatJsonStreamParser();
            var result = parser.ParseDelimiterEnd(chunk);

            Assert.True(result);
        }

        [Theory]
        [InlineData(":hdkjf")]
        [InlineData("Pkh\":sd")]
        [InlineData("Psd:")]
        [InlineData(":")]
        [InlineData("\":\"")]
        [InlineData("\" : \"")]
        public void ParsesSeperator(string chunk)
        {
            var parser = new FlatJsonStreamParser();
            var result = parser.ParseSeperator(chunk);

            Assert.True(result);
        }

        [Theory]
        [InlineData("\" : \"")]
        public void ParsesDelimiterBeforeSeperator(string chunk)
        {
            var parser = new FlatJsonStreamParser();
            var result = parser.ParseDelimiterBeforeSeperator(chunk);

            Assert.True(result);
        }

        [Theory]
        [InlineData(": \"")]
        [InlineData(" : \"Neg")]
        [InlineData(": \"Po")]
        public void ParsesDelimiterAfterSeperator(string chunk)
        {
            var parser = new FlatJsonStreamParser();
            var result = parser.ParseDelimiterAfterSeperator(chunk);

            Assert.True(result);
        }

        [Theory]
        [InlineData("\",")]
        [InlineData("sdfs\",\n")]
        [InlineData("asdas\",\nadasd")]
        [InlineData("ad\",a")]
        [InlineData("ly\",")]
        public void ParsesEndOfLine(string chunk)
        {
            var parser = new FlatJsonStreamParser();
            var result = parser.ParseEndOfLine(chunk);

            Assert.True(result);
        }

        [Fact(DisplayName="NON_TEST")]
        public void StringIndexTests()
        {
            var tstring = "{sdkfj";
            var index = tstring.IndexOf('{');
            testOutputHelper.WriteLine(tstring.Substring(index + 1));

            var tstring2 = "sdfsdf\"sa";
            var i2 = tstring2.IndexOf('"');
            testOutputHelper.WriteLine(tstring2.Substring(0, i2));
        }

        [Theory]
        [InlineData(true, new string[] { "{  ", "\"El", "ectr", "ons\"" })]
        [InlineData(true, new string[] { "\"El", "ectr", "ons\"" })]
        [InlineData(true, new string[] { "\"Elec", "trons\"" })]
        [InlineData(true, new string[] { "\"", "Elec", "trons", "\"" })]
        [InlineData(true, new string[] { "\"", "Elec", "trons\"" })]
        [InlineData(true, new string[] { "\"Elec", "trons", "\"" })]
        [InlineData(true, new string[] { "\"Elec", "trons", "\": \"" })]
        [InlineData(true, new string[] { "\"Elec", "trons", "\": \"Is" })]
        [InlineData(true, new string[] { "\"Elec", "trons", "\" : \"Is" })]
        public void ParsesPropertyGivenBrokenChunks(bool _, string[] chunks)
        {
            var parser = new FlatJsonStreamParser();

            foreach (var chunk in chunks)
            {
                parser.ParseChunk(chunk);
            }

            Assert.Equal("Electrons", parser.Keys.First());
        }

        [Theory]
        [InlineData(true, new string[] { "\"Elec", "trons", "\" : \"Neg", "ative", "ly\"," })]
        public void ParsesPropertyAndValueGivenBrokenChunks(bool _ , string[] chunks)
        {
            var parser = new FlatJsonStreamParser();

            foreach (var chunk in chunks)
            {
                parser.ParseChunk(chunk);
            }

            Assert.Equal("Electrons", parser.Keys.First());
            Assert.Equal("Negatively", parser.Values.First());
        }

        [Theory]
        [InlineData(true, new string[] { "{\n", "\t\"Elec", "trons", "\" : \"Neg", "ative", "ly\",", "\"Pro", "tons\"", ": \"Po", "siti", "vely\"", ",\n" })]
        public void ParsesMultipleKeyValuesGivenBrokenChunks(bool _, string[] chunks)
        {
            var parser = new FlatJsonStreamParser();

            foreach (var chunk in chunks)
            {
                parser.ParseChunk(chunk);
            }

            Assert.True(parser.Keys?.Contains("Electrons"));
            Assert.True(parser.Values?.Contains("Negatively"));

            Assert.True(parser.Keys?.Contains("Protons"));
            Assert.True(parser.Values?.Contains("Positively"));
        }

        [Theory]
        [InlineData(true, new string[]
        {
            "",
"{\n",
" ",
" \"",
"Elect",
"rons",
"\":",
" \"",
"Neg",
"atively",
" charged",
" sub",
"atomic",
" particles",
" in",
" an",
" atom",
"\",\n",
" ",
" \"",
"Pro",
"tons",
"\":",
" \"",
"Pos",
"it",
"ively",
" charged",
" sub",
"atomic",
" particles",
" in",
" an",
" atom",
"\",\n",
" ",
" \"",
"Ne",
"ut",
"rons",
"\":",
" \"",
"Neutral",
" sub",
"atomic",
" particles",
" in",
" an",
" atom",
"\",\n",
" ",
" \"",
"Atomic",
" structure",
"\":",
" \"",
"The",
" arrangement",
" of",
" sub",
"atomic",
" particles",
" in",
" an",
" atom",
"\",\n",
" ",
" \"",
"Quant",
"um",
" mechanics",
"\":",
" \"",
"The",
" study",
" of",
" the",
" behavior",
" of",
" particles",
" at",
" the",
" atomic",
" level",
"\"\n",
"}"
        })]
        public void ParsesWholeJson(bool _, string[] chunks)
        {
            var parser = new FlatJsonStreamParser();

            foreach (var chunk in chunks)
            {
                parser.ParseChunk(chunk);
            }

            Assert.True(true);
        }
    }
}