// Personalise your website here. Empty strings are intentional placeholders.
// CV preview pages are rendered from the PDF for reliable display on mobile.
const portfolioData = {
  cv: "assets/cv/Anjani_Rathnayake_CV.pdf",
  cvPages: ["assets/cv/cv-page-1.png"],
  email: "anjanirathnayake25@gmail.com",
  social: {
    linkedin: "https://www.linkedin.com/in/anjani-rathnayake-000940336/",
    instagram: "https://www.instagram.com/anjani_lil_/",
    whatsapp: "https://wa.me/94721050999" // "https://wa.me/947XXXXXXXX"
  },
  // Set image to a local image path, e.g. "assets/project-thumbnail.jpg".
  // Set url to your published video, GitHub repository, project or social post.
  projects: [
    { title: "Presenting & Video Editing", category: "content", label: "Presenting & editing", description: "Selected on-camera presenting, interviews, video edits and visual storytelling projects.", tags: ["Presenting", "CapCut", "Video editing"], image: "assets/videos/social-media-reel.jpg", url: "", mark: "▶", style: "video",
      videos: [
        { title: "Social media reel", src: "assets/videos/social-media-reel.mp4", poster: "assets/videos/social-media-reel.jpg", duration: "0:40" },
        { title: "Lumi Podcast", src: "assets/videos/lumi-podcast.mp4", poster: "assets/videos/lumi-podcast.jpg", duration: "1:05" },
        { title: "Glowme Street Interview", src: "assets/videos/glowme-street-interview.mp4", poster: "assets/videos/glowme-street-interview.jpg", duration: "0:37" },
        { title: "Lumi Website Reel", src: "assets/videos/lumi-website-reel.mp4", poster: "assets/videos/lumi-website-reel.jpg", duration: "0:22" },
        { title: "Lumi Product Discussion", src: "assets/videos/lumi-product-discussion.mp4", poster: "assets/videos/lumi-product-discussion.jpg", duration: "0:26" }
      ] },
    { title: "Social media creatives", category: "design", label: "Content & design", description: "Selected social media graphics, designs and digital content.", tags: ["Canva", "Social media"], image: "assets/creatives/hip-hop-workshop.png", url: "", mark: "Aa", style: "design",
      creatives: [
        { title: "Sakura Product Information", label: "PDF · 4 pages", poster: "assets/creatives/sakura-1.jpg", pdf: "assets/creatives/sakura-product-info.pdf", pages: ["assets/creatives/sakura-1.jpg", "assets/creatives/sakura-2.jpg", "assets/creatives/sakura-3.jpg", "assets/creatives/sakura-4.jpg"] },
        { title: "Vitamin C Serum", label: "Product creative", poster: "assets/creatives/vitamin-c-serum.jpg", pages: ["assets/creatives/vitamin-c-serum.jpg"] },
        { title: "Social Media Assistant Poster", label: "Recruitment design · work sample", poster: "assets/creatives/recruitment-poster.jpg", pages: ["assets/creatives/recruitment-poster.jpg"] },
        { title: "Hip-Hop Dancing Workshop", label: "Event poster", poster: "assets/creatives/hip-hop-workshop.png", pages: ["assets/creatives/hip-hop-workshop.png"] }
      ] },
    { title: "PartyPalette", category: "tech", label: "Web development", description: "A group website project for party decorations and themes, including UI design and a product catalogue.", tags: ["HTML", "CSS", "PHP", "MySQL"], image: "", url: "", mark: "P.", style: "palette" }
  ]
};
