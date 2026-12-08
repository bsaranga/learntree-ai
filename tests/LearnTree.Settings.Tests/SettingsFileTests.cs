using LearnTree.Host.Settings;
using Xunit;

namespace LearnTree.Settings.Tests;

public class SettingsFileTests
{
    [Fact]
    public void Parse_ValidVaults()
    {
        var settings = SettingsFile.Parse("""{"vaults":[{"name":"Personal","path":"/Users/me/Notes"}]}""");
        Assert.Single(settings.Vaults);
        Assert.Equal("Personal", settings.Vaults[0].Name);
        Assert.Equal("/Users/me/Notes", settings.Vaults[0].Path);
    }

    [Fact]
    public void Parse_RejectsUnknownTopLevelField()
    {
        Assert.Throws<SettingsValidationException>(() =>
            SettingsFile.Parse("""{"vaults":[],"extra":true}"""));
    }

    [Fact]
    public void Parse_RejectsUnknownVaultField()
    {
        Assert.Throws<SettingsValidationException>(() =>
            SettingsFile.Parse("""{"vaults":[{"name":"A","path":"/tmp/a","color":"red"}]}"""));
    }

    [Fact]
    public void Parse_RejectsEmptyName()
    {
        Assert.Throws<SettingsValidationException>(() =>
            SettingsFile.Parse("""{"vaults":[{"name":"","path":"/tmp/a"}]}"""));
    }

    [Fact]
    public void Parse_RejectsNonAbsoluteAndTraversalPaths()
    {
        Assert.Throws<SettingsValidationException>(() =>
            SettingsFile.Parse("""{"vaults":[{"name":"A","path":"relative"}]}"""));
        Assert.Throws<SettingsValidationException>(() =>
            SettingsFile.Parse("""{"vaults":[{"name":"A","path":"/tmp/../etc"}]}"""));
    }

    [Fact]
    public void Parse_RejectsDuplicatePaths()
    {
        Assert.Throws<SettingsValidationException>(() =>
            SettingsFile.Parse("""{"vaults":[{"name":"A","path":"/tmp/a"},{"name":"B","path":"/tmp/A"}]}"""));
    }

    [Fact]
    public void Parse_MissingVaults_Throws()
    {
        Assert.Throws<SettingsValidationException>(() => SettingsFile.Parse("""{}"""));
    }
}
