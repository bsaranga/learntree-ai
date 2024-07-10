using Python.Runtime;

class Program {
    static void Main(string[] args) {
        
        Runtime.PythonDLL = "/usr/lib/x86_64-linux-gnu/libpython3.11.so";
        PythonEngine.Initialize();

        using (Py.GIL()) {
            PythonEngine.RunSimpleString("print(\"Hello from Python\")");
        }
    }
}