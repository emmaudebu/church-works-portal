@props([
    'url',
    'color' => 'primary',
    'align' => 'center',
])
@php($brand = \App\Support\Settings::colors()['primary_700'])
<table class="action" align="{{ $align }}" width="100%" cellpadding="0" cellspacing="0" role="presentation">
<tr>
<td align="{{ $align }}">
<table width="100%" border="0" cellpadding="0" cellspacing="0" role="presentation">
<tr>
<td align="{{ $align }}">
<table border="0" cellpadding="0" cellspacing="0" role="presentation">
<tr>
<td>
<a href="{{ $url }}" class="button button-{{ $color }}" target="_blank" rel="noopener" @if ($color === 'primary') style="background-color: {{ $brand }}; border-bottom: 10px solid {{ $brand }}; border-left: 24px solid {{ $brand }}; border-right: 24px solid {{ $brand }}; border-top: 10px solid {{ $brand }};" @endif>{!! $slot !!}</a>
</td>
</tr>
</table>
</td>
</tr>
</table>
</td>
</tr>
</table>
