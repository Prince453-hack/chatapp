// GTrac Integration Utility
export interface GTracUser {
  id: string;
  username: string;
  email?: string;
}

export interface GTracVehicle {
  id: string;
  name: string;
  model?: string;
  plateNumber?: string;
  userId: string;
}

export class GTracIntegration {
  private apiUrl: string;
  private apiKey: string;

  constructor(apiUrl?: string, apiKey?: string) {
    this.apiUrl = apiUrl || process.env.GTRAC_API_URL || "";
    this.apiKey = apiKey || process.env.GTRAC_API_KEY || "";
  }

  // Method to be called from GTrac when opening a vehicle chat
  async notifyVehicleChatOpened(
    gtracVehicleId: string,
    gtracUserId: string,
    vehicleName?: string,
    username?: string
  ) {
    try {
      // Create or get chat in our system
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/chats`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            gtracUserId,
            gtracVehicleId,
            vehicleName,
            username,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to create/get chat");
      }

      const { chat } = await response.json();

      // Update vehicle status to online
      await this.updateVehicleStatus(gtracVehicleId, true);

      // Notify via WebSocket that chat is opened
      // This would typically be called from GTrac's frontend
      return {
        success: true,
        chatId: chat.id,
        chatUrl: `${process.env.NEXT_PUBLIC_API_URL}/dashboard?chat=${chat.id}`,
      };
    } catch (error) {
      console.error("Error notifying vehicle chat opened:", error);
      throw error;
    }
  }

  // Method to be called from GTrac when closing a vehicle chat
  async notifyVehicleChatClosed(gtracVehicleId: string) {
    try {
      // Update vehicle status to offline
      await this.updateVehicleStatus(gtracVehicleId, false);

      return { success: true };
    } catch (error) {
      console.error("Error notifying vehicle chat closed:", error);
      throw error;
    }
  }

  // Update vehicle status
  async updateVehicleStatus(gtracVehicleId: string, isOnline: boolean) {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/vehicles/status`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            gtracVehicleId,
            isOnline,
            lastSeen: new Date().toISOString(),
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update vehicle status");
      }

      return await response.json();
    } catch (error) {
      console.error("Error updating vehicle status:", error);
      throw error;
    }
  }

  // Bulk update vehicle statuses
  async updateVehicleStatuses(
    vehicles: Array<{
      gtracVehicleId: string;
      isOnline: boolean;
      lastSeen?: string;
    }>
  ) {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/vehicles/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ vehicles }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update vehicle statuses");
      }

      return await response.json();
    } catch (error) {
      console.error("Error updating vehicle statuses:", error);
      throw error;
    }
  }

  // Generate embed code for GTrac to include in vehicle pages
  generateChatEmbedScript(
    gtracVehicleId: string,
    gtracUserId: string,
    vehicleName?: string,
    username?: string,
    vehicleNum?: string
  ) {
    return `
      <script>
        function openChatSupport() {
          // Create popup window for chat
          const popup = window.open(
            '${
              process.env.NEXT_PUBLIC_API_URL
            }/chat-popup?userid=${gtracUserId}&vehicleid=${gtracVehicleId}&vehicleNum=${encodeURIComponent(
      vehicleNum || ""
    )}&vehicleName=${encodeURIComponent(
      vehicleName || ""
    )}&username=${encodeURIComponent(username || "")}',
            'chat-support',
            'width=400,height=600,scrollbars=yes,resizable=yes'
          );
          
          // Notify chat app that vehicle chat is opened
          fetch('${process.env.NEXT_PUBLIC_API_URL}/api/gtrac/chat-opened', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              gtracVehicleId: '${gtracVehicleId}',
              gtracUserId: '${gtracUserId}',
              vehicleName: '${vehicleName || ""}',
              username: '${username || ""}',
              vehicleNum: '${vehicleNum || ""}'
            })
          });

          // Listen for popup close to notify chat app
          const checkClosed = setInterval(() => {
            if (popup.closed) {
              clearInterval(checkClosed);
              fetch('${
                process.env.NEXT_PUBLIC_API_URL
              }/api/gtrac/chat-closed', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  gtracVehicleId: '${gtracVehicleId}'
                })
              });
            }
          }, 1000);
        }
      </script>
      
      <button onclick="openChatSupport()" class="chat-support-btn">
        💬 Chat Support
      </button>
    `;
  }
}

export const gtracIntegration = new GTracIntegration();
