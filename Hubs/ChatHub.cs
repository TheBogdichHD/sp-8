using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using WebApp_SignalR2025.Data;

namespace WebApp_SignalR2025.Hubs
{
    [Authorize]
    public class ChatHub : Hub
    {
        private readonly AppDbContext _db;

        public ChatHub(AppDbContext db)
        {
            _db = db;
        }

        public async Task SendMessage(string message)
        {
            try
            {
                var username = Context.User?.Identity?.Name;
                if (string.IsNullOrEmpty(username))
                {
                    Console.WriteLine("Username is null — user not authenticated");
                    return;
                }

                var user = await _db.Users.FirstOrDefaultAsync(u => u.Username == username);
                var avatar = user?.AvatarUrl ?? "/images/default-avatar.png";

                await Clients.All.SendAsync("ReceiveMessage", username, avatar, message);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error in SendMessage: {ex.Message}");
                throw;
            }
        }

        public async Task TypingNotification()
        {
            var username = Context.User?.Identity?.Name;
            if (!string.IsNullOrEmpty(username))
            {
                await Clients.Others.SendAsync("UserTyping", username);
            }
        }
    }
}