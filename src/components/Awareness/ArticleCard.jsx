export default function ArticleCard(props){
    return(
        <>
            <div className="bg-white rounded-xl overflow-hidden shadow-md border border-gray-100 hover:shadow-lg transition-shadow duration-300 hover:-translate-y-1 transition-transform">
                <div className="p-5">
                    <h3 className="text-lg font-semibold text-primary mb-3">{props.title}</h3>
                    <p className="text-sm text-gray-600 mb-4 line-clamp-3">{props.description}</p>
                    <div className="flex justify-between text-sm text-secondary pt-3 border-t border-gray-100">
                        <span>By: {props.author}</span>
                        <span>{props.date}</span>
                    </div>
                </div>
            </div>
        </>
    )
}

