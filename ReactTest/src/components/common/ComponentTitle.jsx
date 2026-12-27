
const ComponentTitle = ({
    Icon,
    iconSize,
    title
}) => {
  return (
    <div>
        {
            Icon && (
                <Icon size = {iconSize || 20}/>
            )
        }
        <span>{title}</span>
    </div>
  )
}

export default ComponentTitle