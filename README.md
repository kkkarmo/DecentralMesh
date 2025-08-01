# DecentralMesh - Secure P2P Messaging App

DecentralMesh is a proof-of-concept messaging application that demonstrates secure, peer-to-peer communication using a combination of **Web Bluetooth** for local, offline connections and **IPFS (PubSub)** for decentralized, global messaging. All communication over the IPFS channel is secured with **End-to-End Encryption (E2EE)**.

This project was built as a hobby to explore the future of decentralized communication that does not rely on central servers.

## ✨ Key Features

-   **Hybrid Communication:** Seamlessly uses either Web Bluetooth or IPFS depending on availability.
-   **End-to-End Encryption:** Messages sent over the IPFS network are encrypted using the Web Crypto API (AES-GCM), ensuring only the sender and receiver can read them.
-   **Serverless Architecture:** Operates without any central server, making it resilient to censorship and single points of failure.
-   **Bluetooth Mesh:** Connects directly with nearby devices for offline messaging when no internet is available.
-   **IPFS PubSub:** Leverages the InterPlanetary File System's publish-subscribe model for broader, internet-based decentralized messaging.
-   **No Installation:** Runs directly in modern web browsers that support the Web Bluetooth API.

## 🛠️ How to Run This Project

1.  **Clone or Download:** Download the project files (`index.html`, `app.js`, `style.css`) to a folder on your computer.
2.  **Open in Browser:** Open the `index.html` file in a supported web browser (like Google Chrome or Microsoft Edge).
3.  **Set Shared Key:** To enable encryption, enter a shared secret key/password in the "E2E Encryption" box. You must use the **exact same key** on both devices you want to communicate with.
4.  **Connect and Chat:**
    *   **For IPFS:** Once the key is set, you can start sending secure messages. Open the app in two browser tabs to simulate a conversation.
    *   **For Bluetooth:** Click the "Scan Devices" button and pair with another device running the app.

## 📂 Project Files

-   `index.html`: The main structure and user interface of the application.
-   `app.js`: Contains all the core logic, including Bluetooth handling, IPFS simulation, and the E2EE implementation.
-   `style.css`: Provides the styling for the user interface.
-   `README.md`: This file, explaining the project.
-   `LICENSE`: The MIT License file, allowing others to freely use and modify the code.

---

*This project is for educational and experimental purposes.*
