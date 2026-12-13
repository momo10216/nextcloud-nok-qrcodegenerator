<?php

declare(strict_types=1);

namespace OCA\Nokqrgenerator\Controller;

use OCA\Nokqrgenerator\Service\UrlValidator;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\DataResponse;
use OCP\IL10N;
use OCP\IRequest;

class ApiController extends Controller {
	public function __construct(string $appName, IRequest $request, private IL10N $l10n) {
		parent::__construct($appName, $request);
	}

	#[NoAdminRequired]
	public function validate(): DataResponse {
		$url = $this->request->getParam('url', '');
		$isValid = is_string($url) && (new UrlValidator())->isValid($url);

		return new DataResponse(
			[
				'valid' => $isValid,
				'message' => $isValid ? '' : $this->l10n->t('Enter a valid HTTP or HTTPS URL.'),
			],
			$isValid ? 200 : 400,
		);
	}
}
