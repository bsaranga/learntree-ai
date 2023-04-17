import App from "./App";
import { useEffect, useState } from "react";
import Header from "./components/Header";

export default function Layout() {

	const [windowResizeCount, setWindowResizeCount] = useState<number>(0);
	
	useEffect(() => {
		
		function resizeHandler() {
			setWindowResizeCount(c => c + 1);
		}

		window.addEventListener("resize", resizeHandler);

		return () => {
			window.removeEventListener("resize", resizeHandler);
		};

	}, [windowResizeCount]);

	return (
		<div>
			<Header/>
			<App height={(window.innerHeight/16) - 4.5}/>
		</div>
	);
}