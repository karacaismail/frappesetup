"""Context of the product's own server error page (AJA-5424).

The framework's own error page adds the traceback for some users. This page does not:
the traceback names the stack, and the error log already keeps it.
"""

no_cache = 1


def get_context(context):
	context.http_status_code = context.http_status_code or 500
