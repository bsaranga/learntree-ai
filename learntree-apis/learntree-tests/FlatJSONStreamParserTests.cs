using learntree_ai_server.Utilities;

namespace learntree_tests
{
    public class FlatJSONStreamParserTests
    {
        [Theory]
        [InlineData("  { ")]
        [InlineData("  { aksjhdk")]
        public void DetectsBeginning(string chunk)
        {
            var parser = new FlatJsonStreamParser();
            var result = parser.ParseBeginning(chunk);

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
            var result = parser.ParseBeginning(chunk);

            Assert.False(result);
        }

        [Theory]
        [InlineData("}")]
        public void DetectsEnd(string chunk)
        {
            var parser = new FlatJsonStreamParser();
            var result = parser.ParseEnd(chunk);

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
            var result = parser.ParseEnd(chunk);

            Assert.False(result);
        }

        [Theory]
        [InlineData("\"Prop")]
        [InlineData("\" P")]
        [InlineData("\" Psd")]
        [InlineData("\"5df45")]
        [InlineData("  \"prope")]
        [InlineData("       \"5df45")]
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
    }
}