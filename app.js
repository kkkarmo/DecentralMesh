class DecentralMeshApp {
    constructor() {
        this.bluetoothDevice = null;
        this.bluetoothCharacteristic = null;
        this.heliaNode = null;
        this.pubsub = null;
        this.peerId = null;
        this.connectedPeers = new Set();
        this.messageCount = 0;
        this.activeChannels = 0;
        
        // Initialize the app
        this.initializeApp();
        this.setupEventListeners();
        this.initializeIPFS();
    }

    async initializeApp() {
        this.showLoading('Initializing DecentralMesh...');
        
        // Check browser compatibility
        this.checkCompatibility();
        
        // Update UI elements
        this.updateConnectionStatus();
        this.hideLoading();
    }

    checkCompatibility() {
        const bluetoothSupported = 'bluetooth' in navigator;
        const bluetoothStatus = document.getElementById('bluetooth-text');
        const scanButton = document.getElementById('scan-bluetooth');
        
        if (!bluetoothSupported) {
            bluetoothStatus.textContent = 'Not Supported';
            scanButton.disabled = true;
            scanButton.textContent = 'Bluetooth Not Available';
        }
    }

    setupEventListeners() {
        // Bluetooth scan button
        document.getElementById('scan-bluetooth').addEventListener('click', () => {
            this.scanBluetoothDevices();
        });

        // Message sending
        document.getElementById('send-message').addEventListener('click', () => {
            this.sendMessage();
        });

        // Enter key for message input
        document.getElementById('message-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });
    }

    async initializeIPFS() {
        try {
            this.showLoading('Initializing IPFS node...');
            
            // Simulate IPFS initialization (actual Helia would require more complex setup)
            await this.simulateIPFSInitialization();
            
            this.updateIPFSStatus('connected');
            this.updateChannelCount();
            
        } catch (error) {
            console.error('IPFS initialization failed:', error);
            this.updateIPFSStatus('error');
        } finally {
            this.hideLoading();
        }
    }

    async simulateIPFSInitialization() {
        // Simulate async initialization
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Generate a mock peer ID
        this.peerId = 'QmXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXxXx';
        
        // Simulate some connected peers
        this.connectedPeers.add('QmAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaAa');
        this.connectedPeers.add('QmBbBbBbBbBbBbBbBbBbBbBbBbBbBbBbBbBbBbBbBbBbBbBb');
        
        this.updateIPFSInfo();
        
        // Simulate periodic peer updates
        setInterval(() => {
            this.simulatePeerActivity();
        }, 10000);
    }

    simulatePeerActivity() {
        // Randomly add/remove peers to simulate network activity
        const peers = [
            'QmCcCcCcCcCcCcCcCcCcCcCcCcCcCcCcCcCcCcCcCcCcCcCc',
            'QmDdDdDdDdDdDdDdDdDdDdDdDdDdDdDdDdDdDdDdDdDdDdDd',
            'QmEeEeEeEeEeEeEeEeEeEeEeEeEeEeEeEeEeEeEeEeEeEeEe'
        ];
        
        if (Math.random() > 0.5 && this.connectedPeers.size < 5) {
            const newPeer = peers[Math.floor(Math.random() * peers.length)];
            this.connectedPeers.add(newPeer);
        } else if (this.connectedPeers.size > 1) {
            const peersArray = Array.from(this.connectedPeers);
            const peerToRemove = peersArray[Math.floor(Math.random() * peersArray.length)];
            this.connectedPeers.delete(peerToRemove);
        }
        
        this.updateIPFSInfo();
    }

    async scanBluetoothDevices() {
        if (!('bluetooth' in navigator)) {
            this.showMessage('Bluetooth not supported in this browser', 'system');
            return;
        }

        try {
            this.updateBluetoothStatus('connecting');
            this.showLoading('Scanning for Bluetooth devices...');

            const device = await navigator.bluetooth.requestDevice({
                acceptAllDevices: true,
                optionalServices: ['battery_service', 'device_information']
            });

            this.bluetoothDevice = device;
            this.displayBluetoothDevice(device);
            
            // Attempt to connect
            await this.connectBluetoothDevice(device);
            
        } catch (error) {
            console.error('Bluetooth scan failed:', error);
            this.updateBluetoothStatus('error');
            this.showMessage(`Bluetooth error: ${error.message}`, 'system');
        } finally {
            this.hideLoading();
        }
    }

    async connectBluetoothDevice(device) {
        try {
            this.showLoading('Connecting to device...');
            
            await device.gatt.connect();
            this.updateBluetoothStatus('connected');
            this.updateChannelCount();
            
            // Add disconnect listener
            device.addEventListener('gattserverdisconnected', () => {
                this.updateBluetoothStatus('disconnected');
                this.updateChannelCount();
                this.showMessage('Bluetooth device disconnected', 'system');
            });
            
            this.showMessage(`Connected to ${device.name || 'Unknown Device'}`, 'system');
            
        } catch (error) {
            console.error('Bluetooth connection failed:', error);
            this.updateBluetoothStatus('error');
            this.showMessage(`Connection failed: ${error.message}`, 'system');
        } finally {
            this.hideLoading();
        }
    }

    displayBluetoothDevice(device) {
        const deviceList = document.getElementById('device-list');
        const emptyState = deviceList.querySelector('.empty-state');
        
        if (emptyState) {
            emptyState.remove();
        }

        const deviceItem = document.createElement('div');
        deviceItem.className = 'device-item';
        deviceItem.innerHTML = `
            <div class="device-info">
                <div class="device-name">${device.name || 'Unknown Device'}</div>
                <div class="device-id">${device.id}</div>
            </div>
            <div class="device-status">
                <span class="status-dot connected"></span>
                <span>Connected</span>
            </div>
        `;
        
        deviceList.appendChild(deviceItem);
    }

    async sendMessage() {
        const messageInput = document.getElementById('message-input');
        const messageText = messageInput.value.trim();
        
        if (!messageText) return;

        const routingOption = document.querySelector('input[name="routing"]:checked').value;
        
        // Determine which channels to use
        const channels = this.getAvailableChannels(routingOption);
        
        // Always display the message in chat, even if no channels are available
        const channelToDisplay = channels.length > 0 ? channels[0] : 'ipfs'; // Default to IPFS for display
        this.displayMessage(messageText, channelToDisplay, true);
        
        if (channels.length === 0) {
            this.showMessage('Message queued - no active channels available', 'system');
        } else {
            // Send message through available channels
            await this.routeMessage(messageText, channels);
        }
        
        messageInput.value = '';
        this.messageCount++;
        this.updateNetworkStats();
    }

    getAvailableChannels(routingOption) {
        const channels = [];
        
        const bluetoothAvailable = this.bluetoothDevice && this.bluetoothDevice.gatt.connected;
        const ipfsAvailable = this.heliaNode || this.peerId; // Simplified check
        
        switch (routingOption) {
            case 'bluetooth':
                if (bluetoothAvailable) channels.push('bluetooth');
                break;
            case 'ipfs':
                if (ipfsAvailable) channels.push('ipfs');
                break;
            case 'auto':
            default:
                if (bluetoothAvailable) channels.push('bluetooth');
                if (ipfsAvailable) channels.push('ipfs');
                break;
        }
        
        return channels;
    }

    async routeMessage(message, channels) {
        const promises = channels.map(channel => {
            switch (channel) {
                case 'bluetooth':
                    return this.sendBluetoothMessage(message);
                case 'ipfs':
                    return this.sendIPFSMessage(message);
                default:
                    return Promise.resolve();
            }
        });
        
        try {
            await Promise.all(promises);
        } catch (error) {
            console.error('Failed to send message through some channels:', error);
        }
    }

    async sendBluetoothMessage(message) {
        // Simulate sending via Bluetooth
        console.log('Sending via Bluetooth:', message);
        await new Promise(resolve => setTimeout(resolve, 100));
    }

    async sendIPFSMessage(message) {
        // Simulate sending via IPFS
        console.log('Sending via IPFS:', message);
        await new Promise(resolve => setTimeout(resolve, 200));
        
        // Simulate receiving a response after a delay
        setTimeout(() => {
            this.simulateIncomingMessage();
        }, 3000 + Math.random() * 5000);
    }

    simulateIncomingMessage() {
        const responses = [
            'Message received via IPFS network!',
            'Hello from another peer!',
            'Decentralized messaging is working!',
            'Connected through IPFS pubsub',
            'This message came from the network'
        ];
        
        const randomResponse = responses[Math.floor(Math.random() * responses.length)];
        this.displayMessage(randomResponse, 'ipfs', false);
    }

    displayMessage(text, channel, isOwn = false) {
        const chatContainer = document.getElementById('chat-container');
        const messageDiv = document.createElement('div');
        
        messageDiv.className = `message ${isOwn ? 'own' : ''}`;
        
        const timestamp = new Date().toLocaleTimeString();
        const channelClass = channel === 'bluetooth' ? 'channel-bluetooth' : 'channel-ipfs';
        const channelLabel = channel === 'system' ? 'SYSTEM' : channel.toUpperCase();
        
        messageDiv.innerHTML = `
            <div class="message-content">
                <p>${text}</p>
                <div class="message-channel ${channelClass}">${channelLabel}</div>
                <span class="message-time">${timestamp}</span>
            </div>
        `;
        
        chatContainer.appendChild(messageDiv);
        chatContainer.scrollTop = chatContainer.scrollHeight;
    }

    showMessage(text, type = 'system') {
        this.displayMessage(text, type, false);
    }

    updateConnectionStatus() {
        // Update channel indicators
        const bluetoothChannel = document.querySelector('.bluetooth-channel');
        const ipfsChannel = document.querySelector('.ipfs-channel');
        
        const bluetoothConnected = this.bluetoothDevice && this.bluetoothDevice.gatt.connected;
        const ipfsConnected = this.heliaNode || this.peerId;
        
        bluetoothChannel.classList.toggle('active', bluetoothConnected);
        ipfsChannel.classList.toggle('active', ipfsConnected);
    }

    updateBluetoothStatus(status) {
        const dot = document.getElementById('bluetooth-dot');
        const text = document.getElementById('bluetooth-text');
        
        dot.className = 'status-dot';
        
        switch (status) {
            case 'connected':
                dot.classList.add('connected');
                text.textContent = 'Connected';
                break;
            case 'connecting':
                dot.classList.add('connecting');
                text.textContent = 'Connecting...';
                break;
            case 'error':
                text.textContent = 'Connection Error';
                break;
            default:
                text.textContent = 'Disconnected';
        }
        
        this.updateConnectionStatus();
    }

    updateIPFSStatus(status) {
        const dot = document.getElementById('ipfs-dot');
        const text = document.getElementById('ipfs-text');
        
        dot.className = 'status-dot';
        
        switch (status) {
            case 'connected':
                dot.classList.add('connected');
                text.textContent = 'Connected';
                break;
            case 'connecting':
                dot.classList.add('connecting');
                text.textContent = 'Connecting...';
                break;
            case 'error':
                text.textContent = 'Connection Error';
                break;
            default:
                text.textContent = 'Initializing...';
        }
        
        this.updateConnectionStatus();
    }

    updateIPFSInfo() {
        document.getElementById('peer-id').textContent = this.peerId || 'Initializing...';
        document.getElementById('peer-count').textContent = `Peers: ${this.connectedPeers.size}`;
        
        const connectedPeersDiv = document.getElementById('connected-peers');
        if (this.connectedPeers.size > 0) {
            connectedPeersDiv.innerHTML = Array.from(this.connectedPeers)
                .map(peer => `<span class="peer-badge">${peer.substr(0, 12)}...</span>`)
                .join('');
        } else {
            connectedPeersDiv.textContent = 'No peers connected';
        }
    }

    updateChannelCount() {
        const bluetoothConnected = this.bluetoothDevice && this.bluetoothDevice.gatt.connected;
        const ipfsConnected = this.heliaNode || this.peerId;
        
        this.activeChannels = (bluetoothConnected ? 1 : 0) + (ipfsConnected ? 1 : 0);
        
        document.getElementById('active-channels').textContent = this.activeChannels;
    }

    updateNetworkStats() {
        document.getElementById('messages-sent').textContent = this.messageCount;
    }

    showLoading(text) {
        const modal = document.getElementById('loading-modal');
        const loadingText = document.getElementById('loading-text');
        
        loadingText.textContent = text;
        modal.classList.remove('hidden');
    }

    hideLoading() {
        const modal = document.getElementById('loading-modal');
        modal.classList.add('hidden');
    }
}

// Initialize the app when the page loads
document.addEventListener('DOMContentLoaded', () => {
    window.app = new DecentralMeshApp();
});

// Add some sample data and interactions
document.addEventListener('DOMContentLoaded', () => {
    // Simulate some initial activity after a delay
    setTimeout(() => {
        const app = window.app;
        if (app) {
            app.showMessage('Welcome to DecentralMesh! This app combines Bluetooth and IPFS for decentralized messaging.', 'system');
            
            // Add some demo messages
            setTimeout(() => {
                app.displayMessage('Hello! Testing Bluetooth connection...', 'bluetooth', false);
            }, 2000);
            
            setTimeout(() => {
                app.displayMessage('This message is routed through IPFS network', 'ipfs', false);
            }, 4000);
        }
    }, 3000);
});