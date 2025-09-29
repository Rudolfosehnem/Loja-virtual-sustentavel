// Fade-in
const sections = document.querySelectorAll('section');
const observer = new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
        if(entry.isIntersecting) entry.target.classList.add('active');
    });
},{threshold:0.2});
sections.forEach(section=>observer.observe(section));

// Back-to-top
const topBtn = document.getElementById('topBtn');
window.onscroll = function(){
    if(document.body.scrollTop>200 || document.documentElement.scrollTop>200){
        topBtn.style.display="block";
    } else {
        topBtn.style.display="none";
    }
};
topBtn.addEventListener('click',()=>{window.scrollTo({top:0,behavior:'smooth'});});

// FAQ toggle
document.querySelectorAll('.faq-item h3').forEach(faq=>{
    faq.addEventListener('click',()=>{
        const p = faq.nextElementSibling;
        p.style.display = (p.style.display==='block') ? 'none' : 'block';
    });
});

// Blog toggle
document.querySelectorAll('.blog-item h3').forEach(blog=>{
    blog.addEventListener('click',()=>{
        const p = blog.nextElementSibling;
        p.style.display = (p.style.display==='block') ? 'none' : 'block';
    });
});

// Slider loja
const track = document.querySelector('.slider-track');
const slides = document.querySelectorAll('.slide');
const prevBtn = document.querySelector('.prev');
const nextBtn = document.querySelector('.next');
let index = 0;
const slideWidth = slides[0].offsetWidth + 20;
nextBtn.addEventListener('click',()=>{
    if(index < slides.length-3) index++;
    track.style.transform=`translateX(-${slideWidth*index}px)`;
});
prevBtn.addEventListener('click',()=>{
    if(index > 0) index--;
    track.style.transform=`translateX(-${slideWidth*index}px)`;
});

// Banner rotativo
const bannerTrack = document.querySelector('.banner-slide');
let bannerIndex = 0;
const bannerItems = document.querySelectorAll('.banner-item');
setInterval(()=>{
    bannerIndex = (bannerIndex+1)%bannerItems.length;
    bannerTrack.style.transform = `translateX(-${bannerIndex*100}%)`;
},4000);
