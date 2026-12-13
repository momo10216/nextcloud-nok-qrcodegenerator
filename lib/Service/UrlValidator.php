<?php

declare(strict_types=1);

namespace OCA\Nokqrgenerator\Service;

class UrlValidator {
	private const MAX_URL_LENGTH = 2048;

	public function isValid(string $url): bool {
		$url = trim($url);
		if ($url === '' || strlen($url) > self::MAX_URL_LENGTH || filter_var($url, FILTER_VALIDATE_URL) === false) {
			return false;
		}

		$scheme = parse_url($url, PHP_URL_SCHEME);
		return is_string($scheme) && in_array(strtolower($scheme), ['http', 'https'], true);
	}
}
