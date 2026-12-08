from django import template

register = template.Library()


@register.filter
def col_kind(columns, index):
    """রিপোর্টের কলামের ধরন (money/int/text)।"""
    try:
        return columns[index][1]
    except (IndexError, TypeError):
        return "text"


@register.filter
def is_link(cell):
    return isinstance(cell, tuple)


@register.filter
def is_number(cell):
    from decimal import Decimal
    return isinstance(cell, (int, float, Decimal)) and not isinstance(cell, bool)


@register.filter
def get_item(mapping, key):
    return mapping.get(key, key) if hasattr(mapping, "get") else key
