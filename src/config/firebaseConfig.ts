import admin from "firebase-admin";

const serviceAccount = {
	type: process.env.SERVICE_ACC_TYPE,
	project_id: process.env.SERVICE_ACC_PROJECT_ID,
	private_key_id: process.env.SERVICE_ACC_PRIVATE_KEY_ID,
	private_key: process.env.SERVICE_ACC_PRIVATE_KEY,
	client_email: process.env.SERVICE_ACC_CLIENT_EMAIL,
	client_id: process.env.SERVICE_ACC_CLIENT_ID,
	auth_uri: process.env.SERVICE_ACC_AUTH_URI,
	token_uri: process.env.SERVICE_ACC_TOKEN_URI,
	auth_provider_x509_cert_url: process.env.SERVICE_ACC_AUTH_PROVIDER_URL,
	client_x509_cert_url:process.env.SERVICE_ACC_CLIENT_CERT_URL,
	universe_domain: process.env.SERVICE_ACC_UNIVERSE_DOMAIN,
};

admin.initializeApp({
	credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
	storageBucket: process.env.STORAGE_BUCKET || "",
});

const bucket = admin.storage().bucket();

export { bucket };
