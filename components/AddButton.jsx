// Imports
// Component imports
import LinkButton from './LinkButton';

export default function AddButton() {
  return (
    <LinkButton
      href="/add-topic"
      variant="primary"
      size="md"
    >
      Add a topic
    </LinkButton>
  );
}
