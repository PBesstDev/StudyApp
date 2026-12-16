//StudyCard will be the component that displays the question and answer for each study card.
// It will be draggable to left (keep) or right (discard), and will flip to show the answer when clicked.

import { useState, useRef } from 'react';
import Draggable from 'react-draggable';


export default function StudyCard(props) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const cardRef = useRef(null);

  // Constants for swipe and click distances to determine user actions.
  // TO-DO: Change SWIPE_DISTANCE based on screen size
  const SWIPE_DISTANCE = 150;
  const CLICK_DISTANCE = 5;


  let data = (isFlipped ? props.answer : props.question);

  // Handle the drag event to update the position of the card. 

  function handleDrag(event, dragData) {
    setPosition({ x: dragData.x, y: 0 });
  }

  // Handle the stop event to determine if the card was clicked, or ultimately swiped left (keep) or right (discard).
  function handleStop(event, dragData) {
    if (Math.abs(dragData.x) < CLICK_DISTANCE) {
      setIsFlipped(!isFlipped);
    } else if (dragData.x < -SWIPE_DISTANCE) {
      setIsFlipped(false);
      props.onKeep();
    } else if (dragData.x > SWIPE_DISTANCE) {
      setIsFlipped(false);
      props.onDiscard();
    }
    setPosition({ x: 0, y: 0 });
  }


  // Left dragging indicates a "keep" action, while right dragging indicates a "discard" action.
  let hint = '';
  if (position.x < -SWIPE_DISTANCE) hint = 'Keep';
  if (position.x > SWIPE_DISTANCE) hint = 'Discard';


   return (
    <Draggable nodeRef={cardRef} axis="x" position={position} onDrag={handleDrag} onStop={handleStop}>
      <div ref={cardRef} className="study-card" onDoubleClick={() => setIsFlipped(!isFlipped)}>
        <div className="title">{props.title}</div>
        <div className="data">{data}</div>
        <div className={`hint ${hint.toLowerCase()}`}>{hint}</div>
      </div>
    </Draggable>
  );
}