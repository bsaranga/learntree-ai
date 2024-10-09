import { useLayoutEffect, useRef } from 'react';
import logo from '../../assets/logo.png';
import { Form, useNavigate } from 'react-router-dom';
import useAuthStore from '../../stores/authStore';

export default function Login() {
	document.title = 'Login | LearnTree';
	const googleBtnRef = useRef<HTMLDivElement | null>(null);
	const { setUserIdentity } = useAuthStore();
	const navigate = useNavigate();

	function handleCredentialResponse(response: google.accounts.id.CredentialResponse) {
		const clientId = (response as any).clientId;
		const identityToken = response.credential;

		fetch('/id/google-auth', {
			method: 'POST',
			body: JSON.stringify({
				clientId: clientId,
				identityToken: identityToken
			}),
			headers: {
				'Content-Type': 'application/json'
			}
		}).then(async res => {
			const payload = await res.json();
			setUserIdentity({
				userId: payload.userId,
				email: payload.email,
				name: payload.name,
				pictureUrl: payload.picture
			})

			navigate('/', { replace: true })
		})
	}

	useLayoutEffect(() => {
		if (google != undefined && googleBtnRef.current != null) {
			console.log('setting up google signin')
			const googleBtnElement = googleBtnRef.current;
			(google).accounts.id.initialize({use_fedcm_for_prompt: true, client_id: "808971545608-kp12kemqt3h8ho3isofdng0mcmnp7c3o.apps.googleusercontent.com", callback: handleCredentialResponse });
			(google).accounts.id.renderButton( googleBtnElement, { 
				type: 'standard', 
				theme: "outline", 
				size: "large",
				locale: 'en'
			});

			//google.accounts.id.prompt();
			/*
			Uncomment above if prompting is necessary. It will display
			a small card saying, Continue as <user>?
			*/
		}
	});

	return (
		<div className="flex h-screen">
			<div className="w-full max-w-xl p-12 m-auto mx-auto bg-white rounded-lg shadow-md dark:bg-gray-800">
				<div className="flex justify-center mx-auto">
					<img
						className="w-[264px]"
						src={logo}
						alt=""
					/>
				</div>
				<Form method='post' action='/login' replace className="mt-6">
					<div>
						<label className="block text-gray-800 dark:text-gray-200">
							Username
						</label>
						<input
							name='username'
							type="text"
							className="block w-full px-4 py-2 mt-2 text-gray-700 bg-white border rounded-lg dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600 focus:border-blue-400 dark:focus:border-blue-300 focus:ring-blue-300 focus:outline-none focus:ring focus:ring-opacity-40"
						/>
					</div>

					<div className="mt-4">
						<div className="flex items-center justify-between">
							<label className="block text-gray-800 dark:text-gray-200">
								Password
							</label>
							<a
								href="#"
								className="text-sm text-gray-600 dark:text-gray-400 hover:underline"
							>
								Forgot Password?
							</a>
						</div>

						<input
							name='password'
							type="password"
							className="block w-full px-4 py-2 mt-2 text-gray-700 bg-white border rounded-lg dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600 focus:border-blue-400 dark:focus:border-blue-300 focus:ring-blue-300 focus:outline-none focus:ring focus:ring-opacity-40"
						/>
					</div>

					<div className="mt-6">
						<button type='submit' className="w-full px-6 py-2.5 font-medium tracking-wide text-white capitalize transition-colors duration-300 transform bg-gray-800 rounded-lg hover:bg-gray-700 focus:outline-none focus:ring focus:ring-gray-300 focus:ring-opacity-50">
							Sign In
						</button>
					</div>
				</Form>
				<div className="flex items-center justify-between mt-6">
					<span className="w-1/5 border-b dark:border-gray-600 lg:w-1/5"></span>
					<div className="text-sm text-center text-gray-500 uppercase dark:text-gray-400 hover:underline">or try with a social identity</div>
					<span className="w-1/5 border-b dark:border-gray-400 lg:w-1/5"></span>
				</div>
				<div className='flex justify-center mt-6'>
					<div ref={googleBtnRef}></div>
				</div>
				<p className="mt-8 text-sm font-light text-center text-gray-400">
					{" "}
					Don't have an account?{" "}
					<a
						href="#"
						className="font-medium text-gray-700 dark:text-gray-200 hover:underline"
					>
						Create One
					</a>
				</p>
			</div>
		</div>
	);
}
