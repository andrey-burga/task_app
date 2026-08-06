interface StatCardProps {
    title: string
    value: string | number
}


export default function StatCard({
    title,
    value
}: StatCardProps) {
    return (
        <div className="rounded-xl border p-5">
            <h3>{title}</h3>
            <p>{value}</p>
        </div>

        

    )
}