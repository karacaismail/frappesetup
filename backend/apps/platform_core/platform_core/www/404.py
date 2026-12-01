"""Context of the product's own "not found" page (AJA-5424)."""


def get_context(context):
	context.http_status_code = 404
