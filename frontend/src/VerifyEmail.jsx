
import { useEffect, useState } from "react";

function VerifyEmail() {
    const [message, setMessage] = useState("Verifying your email...");
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const token = params.get("token");

        if (!token) {
            setMessage("Verification token is missing.");
            return;
        }

        fetch(`http://localhost:8081/api/auth/verify-email?token=${encodeURIComponent(token)}`)
            .then(async (response) => {
                const data = await response.text();

                if (!response.ok) {
                    throw new Error(data);
                }

                setMessage(data);
                setSuccess(true);
            })
            .catch((error) => {
                setMessage(error.message || "Email verification failed.");
            });
    }, []);

    return (
        <div style={{ textAlign: "center", marginTop: "100px" }}>
            <h2>{message}</h2>
            {success && <p>Your ShopZone account is now active. You can log in.</p>}
        </div>
    );
}

export default VerifyEmail;
