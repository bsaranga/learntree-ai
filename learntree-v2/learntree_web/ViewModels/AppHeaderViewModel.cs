namespace learntree_web;

public class AppHeaderViewModel
{
    public AppHeaderViewModel()
    {
        UserInitials = "Ux";
        IsAuthenticated = false;
    }
    
    public string UserInitials { get; set; }
    public bool IsAuthenticated { get; set; }
}
