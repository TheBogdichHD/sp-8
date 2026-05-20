using System.ComponentModel.DataAnnotations;

namespace WebApp_SignalR2025.Models
{
    public class AppUser
    {
        [Key]
        public int Id { get; set; }
        
        [Required, MaxLength(50)]
        public string Username { get; set; }
        
        [Required]
        public string Password { get; set; }
        
        [MaxLength(200)]
        public string AvatarUrl { get; set; } = "/images/default-avatar.png";
    }
}