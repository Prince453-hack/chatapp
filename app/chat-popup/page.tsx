import React from "react";

interface ChatPopupPageProps {
  searchParams: {
    vehicleId?: string;
    userId?: string;
    vehicleName?: string;
    username?: string;
    vehicleNum?: string;
  };
}

export default function ChatPopupPage({ searchParams }: ChatPopupPageProps) {
  const { vehicleId, userId, vehicleName, username, vehicleNum } = searchParams;

  return (
    <html>
      <head>
        <title>Chat Support - {vehicleName || vehicleId}</title>
        <link rel="icon" href="/favicon.ico" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body className="min-h-screen bg-background">
        <div className="container mx-auto p-4 max-w-md">
          <div className="bg-card rounded-lg shadow-lg">
            <div className="p-4 border-b">
              <h1 className="text-lg font-semibold">Chat Support</h1>
              <p className="text-sm text-muted-foreground">
                {vehicleName || vehicleId} {vehicleNum ? `(${vehicleNum})` : ""}{" "}
                - {username || userId}
              </p>
            </div>

            <div className="p-4 text-center">
              <p className="text-muted-foreground mb-4">
                Connecting to support agent...
              </p>

              <p className="text-sm">
                Vehicle ID: {vehicleId}
                <br />
                {vehicleNum && (
                  <>
                    Vehicle Number: {vehicleNum}
                    <br />
                  </>
                )}
                User ID: {userId}
              </p>
            </div>
          </div>
        </div>

        <script
          dangerouslySetInnerHTML={{
            __html: `
              // Initialize chat connection when popup opens
              window.onload = function() {
                // Notify main chat app that vehicle chat is opened
                fetch('/api/gtrac/chat-opened', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    gtracVehicleId: '${vehicleId}',
                    gtracUserId: '${userId}',
                    vehicleName: '${vehicleName || vehicleId}',
                    username: '${username || userId}',
                    vehicleNum: '${vehicleNum || ""}'
                  })
                }).then(response => response.json())
                .then(data => {
                  if (data.success) {
                    // Redirect to main chat interface
                    window.location.href = '/dashboard?chat=' + data.chatId;
                  }
                });
              };

              // Notify when popup is closed
              window.onbeforeunload = function() {
                fetch('/api/gtrac/chat-closed', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    gtracVehicleId: '${vehicleId}'
                  })
                });
              };
            `,
          }}
        />
      </body>
    </html>
  );
}
