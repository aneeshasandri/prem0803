import { Carousel } from "react-bootstrap";

function BannerSlider({banners}) {
    console.log("Banners received:", banners); // Debug log
    
    return ( 
        <Carousel 
            className="banner-carousel"
            interval={3000} // Auto-slide every 3 seconds
            pause="hover"
        >
            {banners && banners.length > 0 ? (
                banners.map((banner, index) => (
                    <Carousel.Item key={index}>
                        <img 
                            src={banner.url} 
                            alt={banner.name || `Banner ${index + 1}`} 
                            className="d-block w-100"
                            style={{ 
                                height: '300px', 
                                objectFit: 'cover' 
                            }}
                        />
                    </Carousel.Item>
                ))
            ) : (
                <Carousel.Item>
                    <div style={{ 
                        height: '400px', 
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center' 
                    }}>
                        <h3 className="text-white">Welcome to Our Platform</h3>
                    </div>
                </Carousel.Item>
            )}
        </Carousel>
     );
}

export default BannerSlider;