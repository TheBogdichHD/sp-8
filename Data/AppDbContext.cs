using Microsoft.EntityFrameworkCore;
using WebApp_SignalR2025.Models;

namespace WebApp_SignalR2025.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<AppUser> Users { get; set; }
    }
}