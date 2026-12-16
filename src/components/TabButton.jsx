//Tab Buttons are, well, buttons with some fancy additional React features.

export default function TabButton(props){
    return(
      <button 
        type="button"
        className={`${props.className} ${props.isSelected ? 'selected' : ''}`}
        onClick={props.onClick}>
        {props.children || props.label}
      </button>
    )
}
