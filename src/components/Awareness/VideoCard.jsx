export default function VideoCard(props){
    return(
        <>
            <div className="min-w-[280px] bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 hover:-translate-y-1 transition-transform">
                <img src={props.video.thumbnail_image} 
                    alt={props.video.title} 
                    className="w-full h-40 object-cover" />
                <div className="p-4">
                    <h4 className="text-base font-semibold text-primary mb-2">{props.video.title}</h4>
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">{props.video.description}</p>
                    <div className="flex justify-between text-sm text-secondary">
                        <span>{props.video.view_count} views</span>
                        <span>{props.video.publish_date ? new Date(props.video.publish_date).toLocaleDateString() : 'No date'}</span>
                    </div>
                </div>
            </div>
        </>   
    )
}