"""Context of the product's own message page (AJA-5424).

The framework finds this template before its own one, and then reads the context from this module.
The context stays the framework's: title, message and status code of the page.
"""

from frappe.www.message import get_context, no_cache

__all__ = ["get_context", "no_cache"]
