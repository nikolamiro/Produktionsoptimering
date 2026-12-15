import { ArrowLeft, AtSign, Camera, Coffee, HelpCircle, Menu, Minus, Plus, ShoppingBag, Star, Trash2, Users, X } from 'lucide-react'

const icons = { ArrowLeft, AtSign, Camera, Coffee, HelpCircle, Menu, Minus, Plus, ShoppingBag, Star, Trash2, Users, X }

// Generisk ikonkomponent så att vi kan skriva <Icon name="Coffee" />
export default function Icon({ name, size = 20, ...props }) {
  const Component = icons[name] || HelpCircle
  return <Component size={size} aria-hidden="true" focusable="false" {...props} />
}
