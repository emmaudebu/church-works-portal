@props(['url'])
<tr>
<td class="header">
<a href="{{ $url }}" style="display: inline-block; text-decoration: none;">
<img src="{{ url(\App\Support\Settings::logoUrl('light')) }}" class="logo" alt="" width="64" height="64">
<span class="church-name">{!! $slot !!}</span>
</a>
</td>
</tr>
