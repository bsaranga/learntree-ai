namespace test_mvc.Models;

public class WelcomeModel
{
    public WelcomeModel(string name, int numTimes = 1, bool active = false)
    {
        Name = name;
        NumTimes = numTimes;
        Active = active;
    }

    public string Name { get; }
    public int NumTimes { get; }
    public bool Active { get; set; }
}
