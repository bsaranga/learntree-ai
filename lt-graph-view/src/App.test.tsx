import { render, screen } from "@testing-library/react";
import App from "./App";

describe("App", () => {
    it("renders component", async () => {
        render(<App/>);
        const titleElement = await screen.findByText(/Vite \+ React/i);
        expect(titleElement).toBeInTheDocument();
    })
})